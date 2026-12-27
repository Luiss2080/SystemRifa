import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { resetDb } from './helpers/resetDb.js';

const CLAVE = 'Prueba1234';
const conToken = (metodo, ruta, token) =>
  request(app)[metodo](`/api${ruta}`).set('Authorization', `Bearer ${token}`);

async function ingresar(email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password }).expect(200);
  return res.body.accessToken;
}

describe('Comunidad: favoritas, mensajes de apoyo y logros', () => {
  let token;
  let admin;
  let usuarioId;
  let causa;
  let rifa;

  beforeAll(async () => {
    await resetDb();
    const reg = await request(app)
      .post('/api/auth/registro')
      .send({
        nombres: 'Rosa',
        apellidos: 'Suárez',
        alias: 'rosita',
        email: 'rosa@test.local',
        password: CLAVE
      })
      .expect(201);
    usuarioId = reg.body.usuario.usuarioId;
    token = await ingresar('rosa@test.local', CLAVE);
    admin = await ingresar(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
    causa = await prisma.causaSolidaria.create({ data: { nombre: 'Albergue', meta: 1000 } });
    rifa = await prisma.rifa.create({
      data: {
        usuarioCreadorId: usuarioId,
        causaId: causa.causaId,
        nombre: 'Rifa de prueba',
        precioTicket: 10,
        cantidadTickets: 3,
        fechaInicio: new Date(Date.now() - 1000),
        fechaFin: new Date(Date.now() + 86_400_000),
        tickets: {
          create: [
            { numeroTicket: 1, estado: 'VENDIDO', usuarioId },
            { numeroTicket: 2 },
            { numeroTicket: 3 }
          ]
        }
      }
    });
  });

  afterAll(() => prisma.$disconnect());

  it('guarda, lista y quita favoritas propias', async () => {
    await request(app).get('/api/favoritos').expect(401);
    await conToken('put', `/favoritos/${rifa.rifaId}`, token).expect(200);
    await conToken('put', `/favoritos/${rifa.rifaId}`, token).expect(200);
    await conToken('put', '/favoritos/99999', token).expect(404);

    const lista = await conToken('get', '/favoritos', token).expect(200);
    expect(lista.body.items).toHaveLength(1);
    expect(lista.body.items[0]).toMatchObject({ rifaId: rifa.rifaId, ticketsDisponibles: 2 });
    const ajena = await conToken('get', '/favoritos', admin).expect(200);
    expect(ajena.body.items).toHaveLength(0);

    await conToken('delete', `/favoritos/${rifa.rifaId}`, token).expect(200);
    const vacia = await conToken('get', '/favoritos', token).expect(200);
    expect(vacia.body.items).toHaveLength(0);
  });

  it('publica un mensaje solo después de revisarlo y sin datos personales', async () => {
    const { causaId } = causa;
    await conToken('post', '/apoyos', token).send({ causaId, texto: 'x'.repeat(281) }).expect(400);
    await conToken('post', '/apoyos', token).send({ causaId: 9999, texto: '¡Fuerza!' }).expect(404);
    const { body } = await conToken('post', '/apoyos', token)
      .send({ causaId, texto: '¡Fuerza, albergue!' })
      .expect(201);
    expect(body.apoyo.estado).toBe('PENDIENTE');

    const antes = await request(app).get(`/api/apoyos/publicos?causaId=${causaId}`).expect(200);
    expect(antes.body.items).toHaveLength(0);

    const ruta = `/apoyos/${body.apoyo.mensajeId}/estado`;
    await conToken('get', '/apoyos', token).expect(403);
    await conToken('patch', ruta, token).send({ estado: 'PUBLICADO' }).expect(403);
    await conToken('patch', ruta, admin).send({ estado: 'PUBLICADO' }).expect(200);

    const despues = await request(app).get('/api/apoyos/publicos').expect(200);
    expect(despues.body.items[0]).toMatchObject({ alias: 'rosita', texto: '¡Fuerza, albergue!' });
    expect(JSON.stringify(despues.body)).not.toMatch(/Suárez|rosa@test/);
    expect(await prisma.auditoria.count({ where: { accion: 'MODERAR_APOYO' } })).toBe(1);
  });

  it('no admite más de tres mensajes en revisión por persona', async () => {
    const enviar = () =>
      conToken('post', '/apoyos', token).send({ causaId: causa.causaId, texto: 'Un abrazo grande' });
    for (let i = 0; i < 3; i++) await enviar().expect(201);
    await enviar().expect(409);
  });

  it('calcula la actividad con datos reales de la cuenta', async () => {
    const { body } = await conToken('get', '/logros/mios', token).expect(200);
    expect(body.actividad).toMatchObject({
      numeros: 1,
      rifas: 1,
      causas: 1,
      premios: 0,
      mensajes: 1,
      favoritas: 0
    });
  });
});
