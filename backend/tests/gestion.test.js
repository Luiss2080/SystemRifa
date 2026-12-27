import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { resetDb } from './helpers/resetDb.js';

async function registrarYLoguear(datos) {
  const reg = await request(app).post('/api/auth/registro').send(datos);
  expect(reg.status).toBe(201);
  const login = await request(app).post('/api/auth/login').send({
    email: datos.email,
    password: datos.password
  });
  expect(login.status).toBe(200);
  return {
    usuario: reg.body.usuario,
    accessToken: login.body.accessToken
  };
}

async function loginAdmin() {
  const login = await request(app).post('/api/auth/login').send({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD
  });
  expect(login.status).toBe(200);
  return login.body;
}

async function crearRifaAprobada({ organizadorToken, adminToken, premios = [] }) {
  const inicio = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
  const fin = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const sol = await request(app)
    .post('/api/solicitudes')
    .set('Authorization', `Bearer ${organizadorToken}`)
    .send({
      nombre: 'Rifa Gestión Test',
      precioTicket: 20,
      cantidadTickets: 10,
      fechaInicio: inicio,
      fechaFin: fin
    })
    .expect(201);

  const solId = sol.body.solicitud.rifaSolicitadaId;

  await request(app)
    .patch(`/api/solicitudes/${solId}/estado`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ estado: 'PAGO_CONFIRMADO' })
    .expect(200);

  const aprob = await request(app)
    .post(`/api/solicitudes/${solId}/aprobar`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({})
    .expect(200);

  const rifaId = aprob.body.rifa.rifaId;

  for (const p of premios) {
    await request(app)
      .post(`/api/rifas/${rifaId}/premios`)
      .set('Authorization', `Bearer ${organizadorToken}`)
      .send(p)
      .expect(201);
  }

  return rifaId;
}

async function venderNumeros({ rifaId, compradorToken, adminToken, numeros }) {
  await request(app)
    .post(`/api/rifas/${rifaId}/reservas`)
    .set('Authorization', `Bearer ${compradorToken}`)
    .send({ numeros })
    .expect(201);

  const tickets = await prisma.ticket.findMany({
    where: { rifaId, numeroTicket: { in: numeros } }
  });

  const pago = await request(app)
    .post('/api/pagos')
    .set('Authorization', `Bearer ${compradorToken}`)
    .send({
      rifaId,
      ticketIds: tickets.map((t) => t.ticketId),
      metodo: 'QR',
      referencia: `REF-${numeros.join('-')}`
    })
    .expect(201);

  await request(app)
    .patch(`/api/pagos/${pago.body.pago.pagoId}/verificar`)
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ aprobado: true })
    .expect(200);

}

const persona = (n) => ({
  nombres: `Persona${n}`,
  apellidos: 'Prueba',
  alias: `persona${n}`,
  email: `persona${n}@example.com`,
  telefono: `7000000${n}`,
  password: 'Clave12345'
});

const consultar = (ruta, token) =>
  request(app).get(`/api/gestion${ruta}`).set('Authorization', `Bearer ${token}`);

describe('Gestión avanzada', () => {
  let admin;
  let org;
  let otro;
  let ana;
  let beto;
  let rifaId;

  beforeEach(async () => {
    await resetDb();
    admin = (await loginAdmin()).accessToken;
    org = (await registrarYLoguear(persona(1))).accessToken;
    otro = (await registrarYLoguear(persona(2))).accessToken;
    ana = (await registrarYLoguear(persona(3))).accessToken;
    beto = (await registrarYLoguear(persona(4))).accessToken;
    const rol = await prisma.rol.findUnique({ where: { nombre: 'ORGANIZADOR' } });
    for (const alias of ['persona1', 'persona2']) {
      const { usuarioId } = await prisma.usuario.findUnique({ where: { alias } });
      await request(app)
        .put(`/api/usuarios/${usuarioId}/roles/${rol.rolId}`)
        .set('Authorization', `Bearer ${admin}`);
    }
    rifaId = await crearRifaAprobada({
      organizadorToken: org,
      adminToken: admin,
      premios: [{ nombre: 'Bicicleta', valor: 900 }]
    });
    await venderNumeros({ rifaId, compradorToken: ana, adminToken: admin, numeros: [1, 2] });
    await request(app)
      .post(`/api/rifas/${rifaId}/reservas`)
      .set('Authorization', `Bearer ${beto}`)
      .send({ numeros: [5] })
      .expect(201);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('muestra todas las rifas a administración y las niega a quien organiza', async () => {
    const { body } = await consultar('/rifas', admin).expect(200);
    expect(body.items).toHaveLength(1);
    expect(body.items[0]).toMatchObject({
      rifaId,
      recaudado: '40.00',
      organizador: { alias: 'persona1' },
      conteos: { VENDIDO: 2, RESERVADO: 1, DISPONIBLE: 7 }
    });
    await consultar('/rifas', org).expect(403);
    await consultar('/rifas', ana).expect(403);
  });

  it('oculta los datos personales hasta que hay un premio por entregar', async () => {
    const antes = await consultar('/participantes', org).expect(200);
    const comprador = antes.body.items.find((p) => p.alias === 'persona3');
    expect(comprador).toMatchObject({ vendidos: 2, aporte: '40.00', contacto: null });
    expect(antes.body.items.find((p) => p.alias === 'persona4').venceReserva).toBeTruthy();
    expect((await consultar('/participantes', otro).expect(200)).body.items).toHaveLength(0);

    const completo = await consultar('/participantes', admin).expect(200);
    expect(completo.body.items[0].contacto.email).toBe('persona3@example.com');

    await request(app)
      .post(`/api/rifas/${rifaId}/sorteo`)
      .set('Authorization', `Bearer ${admin}`)
      .send({ forzar: true, observacion: 'Prueba' })
      .expect(200);
    const despues = await consultar('/participantes', org).expect(200);
    const ganador = despues.body.items.find((p) => p.alias === 'persona3');
    expect(ganador.contacto).toEqual({ nombre: 'Persona3 Prueba', telefono: '70000003' });

    const entregas = await consultar('/entregas', org).expect(200);
    expect(entregas.body).toMatchObject({ pendientes: 1, items: [{ nombre: 'Bicicleta' }] });
    expect((await consultar('/entregas', otro).expect(200)).body.items).toHaveLength(0);
  });

  it('reúne inicios, cierres y vencimientos dentro del período', async () => {
    const dia = 86_400_000;
    const desde = new Date(Date.now() - dia).toISOString();
    const hasta = new Date(Date.now() + 10 * dia).toISOString();
    const { body } = await consultar(`/calendario?desde=${desde}&hasta=${hasta}`, org).expect(200);
    expect(body.items.map((e) => e.tipo)).toEqual(['INICIO', 'RESERVA', 'CIERRE']);
    await consultar(`/calendario?desde=${hasta}&hasta=${desde}`, org).expect(400);
  });

  it('suma las ventas por día y deja en cero los días sin pagos', async () => {
    const { body } = await consultar('/ventas?dias=7', org).expect(200);
    expect(body.items).toHaveLength(7);
    expect(body.items.at(-1)).toMatchObject({ monto: '40.00', numeros: 2, pagos: 1 });
    expect(body.items[0]).toMatchObject({ monto: '0.00', numeros: 0 });
    expect((await consultar('/ventas?dias=7', otro)).body.items.at(-1).monto).toBe('0.00');
  });
});
