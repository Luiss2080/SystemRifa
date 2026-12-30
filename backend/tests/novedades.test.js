import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { resetDb } from './helpers/resetDb.js';

const PIXEL =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const FOTO = `data:image/png;base64,${PIXEL}`;
const TEXTO = 'Compramos alimento para dos semanas.';

async function ingresar(email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password }).expect(200);
  return `Bearer ${res.body.accessToken}`;
}

async function crearCuenta(alias, organiza) {
  const datos = { alias, email: `${alias}@ejemplo.com`, nombres: 'Org', apellidos: 'Prueba', password: 'Password123' };
  const { body } = await request(app).post('/api/auth/registro').send(datos).expect(201);
  if (organiza) {
    const rol = await prisma.rol.findUnique({ where: { nombre: 'ORGANIZADOR' } });
    await prisma.rolUsuario.create({ data: { usuarioId: body.usuario.usuarioId, rolId: rol.rolId } });
  }
  return { id: body.usuario.usuarioId, token: await ingresar(datos.email, datos.password) };
}

const publicar = (token, datos) =>
  request(app)
    .post('/api/novedades')
    .set('Authorization', token)
    .send({ titulo: 'Entrega de alimento', contenido: TEXTO, ...datos });

describe('Novedades y evidencias', () => {
  let admin, org, otra, persona, causa, rifa;

  beforeEach(async () => {
    await resetDb();
    admin = await ingresar(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
    org = await crearCuenta('org_nov', true);
    otra = await crearCuenta('org_nov2', true);
    persona = await crearCuenta('persona_nov', false);
    causa = await prisma.causaSolidaria.create({ data: { nombre: 'Comedor de prueba' } });
    rifa = await prisma.rifa.create({
      data: {
        usuarioCreadorId: org.id,
        causaId: causa.causaId,
        nombre: 'Rifa de prueba',
        precioTicket: '10.00',
        cantidadTickets: 10,
        fechaInicio: new Date(),
        fechaFin: new Date(Date.now() + 86_400_000)
      }
    });
  });

  afterAll(() => prisma.$disconnect());

  it('publica con foto, la sirve con su tipo y no la incluye en el listado', async () => {
    const { body } = await publicar(admin, {
      tipo: 'ENTREGA',
      causaId: causa.causaId,
      montoUsado: '120.5',
      imagen: FOTO
    }).expect(201);
    const id = body.novedad.novedadId;

    const lista = await request(app).get(`/api/novedades?causa=${causa.causaId}&tipo=ENTREGA`).expect(200);
    expect(lista.body.pagination.total).toBe(1);
    expect(lista.body.items[0]).toMatchObject({ tieneImagen: true, montoUsado: '120.50', publicadoPor: 'Administración' });
    expect(lista.body.items[0]).not.toHaveProperty('imagen');
    expect(lista.body.items[0]).not.toHaveProperty('autor');

    const foto = await request(app).get(`/api/novedades/${id}/imagen`).expect(200);
    expect(foto.headers['content-type']).toBe('image/png');
    expect(foto.body.toString('base64')).toBe(PIXEL);
    await request(app).get('/api/novedades?tipo=ANUNCIO').expect(200).expect((r) => expect(r.body.items).toEqual([]));
  });

  it('rechaza archivos que no son una foto o pesan demasiado', async () => {
    const falsa = `data:image/png;base64,${Buffer.from('<svg onload=alert(1)>').toString('base64')}`;
    const pesada = `data:image/png;base64,${Buffer.concat([Buffer.from(PIXEL, 'base64'), Buffer.alloc(420 * 1024)]).toString('base64')}`;
    for (const imagen of [falsa, pesada, 'data:image/svg+xml;base64,PHN2Zz4=', 'https://ejemplo.com/a.png']) {
      await publicar(admin, { imagen }).expect(400);
    }
    expect(await prisma.novedad.count()).toBe(0);
  });

  it('quien organiza solo publica sobre sus rifas y gestiona lo suyo', async () => {
    await request(app).post('/api/novedades').send({}).expect(401);
    await publicar(persona.token, { rifaId: rifa.rifaId }).expect(403);
    await publicar(otra.token, { rifaId: rifa.rifaId }).expect(403);
    await publicar(org.token, { causaId: causa.causaId }).expect(400);

    const { body } = await publicar(org.token, { rifaId: rifa.rifaId }).expect(201);
    expect(body.novedad).toMatchObject({ publicadoPor: 'Organización', causa: { causaId: causa.causaId } });
    const ruta = `/api/novedades/${body.novedad.novedadId}`;
    await request(app).patch(ruta).set('Authorization', otra.token).send({ publicada: false }).expect(403);
    await request(app).delete(ruta).set('Authorization', otra.token).expect(403);

    const ajena = await request(app).get('/api/novedades/gestion').set('Authorization', otra.token).expect(200);
    expect(ajena.body.items).toHaveLength(0);
    const propia = await request(app).get('/api/novedades/gestion').set('Authorization', org.token).expect(200);
    expect(propia.body.items).toHaveLength(1);
  });

  it('oculta, edita, borra y deja registro en auditoría', async () => {
    const { body } = await publicar(admin, { imagen: FOTO }).expect(201);
    const id = body.novedad.novedadId;
    const ruta = `/api/novedades/${id}`;
    const editar = (datos) => request(app).patch(ruta).set('Authorization', admin).send(datos).expect(200);

    await editar({ publicada: false });
    await request(app).get(ruta).expect(404);
    await request(app).get(`${ruta}/imagen`).expect(404);
    await request(app).get('/api/novedades').expect((r) => expect(r.body.items).toHaveLength(0));
    const oculta = await request(app).get(`/api/novedades/gestion/${id}`).set('Authorization', admin).expect(200);
    expect(oculta.body.novedad.imagen).toBe(FOTO);

    await editar({ publicada: true, titulo: 'Título corregido', imagen: null });
    const detalle = await request(app).get(ruta).expect(200);
    expect(detalle.body.novedad).toMatchObject({ titulo: 'Título corregido', tieneImagen: false });

    await request(app).delete(ruta).set('Authorization', admin).expect(200);
    await request(app).get(ruta).expect(404);
    const acciones = await prisma.auditoria.findMany({ where: { entidad: 'novedad' }, orderBy: { auditoriaId: 'asc' } });
    expect(acciones.map((a) => a.accion)).toEqual(['CREAR_NOVEDAD', 'OCULTAR_NOVEDAD', 'EDITAR_NOVEDAD', 'ELIMINAR_NOVEDAD']);
  });
});
