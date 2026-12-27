import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { resetDb } from './helpers/resetDb.js';

const CONSULTA = {
  nombre: 'Rosa Vaca',
  contacto: 'rosa@ejemplo.com',
  motivo: 'pago',
  mensaje: 'Quiero saber si llegó mi comprobante.'
};

const enviar = (datos = {}, token) => {
  const peticion = request(app).post('/api/consultas');
  if (token) peticion.set('Authorization', `Bearer ${token}`);
  return peticion.send({ ...CONSULTA, ...datos });
};

async function tokenDe(email, password) {
  const res = await request(app).post('/api/auth/login').send({ email, password });
  expect(res.status).toBe(200);
  return res.body.accessToken;
}

const tokenAdmin = () => tokenDe(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);

async function tokenParticipante() {
  const datos = {
    alias: 'rosa_v',
    email: 'rosa@ejemplo.com',
    nombres: 'Rosa',
    apellidos: 'Vaca',
    password: 'Password123'
  };
  const res = await request(app).post('/api/auth/registro').send(datos);
  expect(res.status).toBe(201);
  return tokenDe(datos.email, datos.password);
}

describe('Consultas de contacto', () => {
  beforeEach(async () => {
    await resetDb();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('recibe consultas sin sesión, valida los datos y descarta a los robots', async () => {
    const res = await enviar();
    expect(res.status).toBe(201);
    expect(res.body.consulta).toMatchObject({ estado: 'NUEVA', motivo: 'pago' });
    expect(res.body.consulta).not.toHaveProperty('notaInterna');

    expect((await enviar({ contacto: 'sin-datos' })).status).toBe(400);
    expect((await enviar({ motivo: 'inventado' })).status).toBe(400);
    expect((await enviar({ contacto: '+591 700 11111' })).status).toBe(201);

    const robot = await enviar({ sitioWeb: 'https://spam.example' });
    expect(robot.status).toBe(201);
    expect(robot.body).not.toHaveProperty('consulta');
    expect(await prisma.consulta.count()).toBe(2);
  });

  it('limita los envíos seguidos', async () => {
    for (let i = 0; i < 5; i += 1) expect((await enviar()).status).toBe(201);
    expect((await enviar()).status).toBe(429);
  });

  it('cada persona ve solo las suyas y la bandeja exige permiso', async () => {
    const token = await tokenParticipante();
    const con = (ruta) => request(app).get(ruta).set('Authorization', `Bearer ${token}`);
    await enviar();
    expect((await enviar({ motivo: 'premio' }, token)).status).toBe(201);

    const mias = await con('/api/consultas/mias');
    expect(mias.body.items).toHaveLength(1);
    expect(mias.body.items[0].motivo).toBe('premio');

    expect((await request(app).get('/api/consultas/mias')).status).toBe(401);
    expect((await con('/api/consultas')).status).toBe(403);
    expect((await con('/api/consultas/resumen')).status).toBe(403);
  });

  it('administración filtra, anota y resuelve, con registro en auditoría', async () => {
    const id = (await enviar()).body.consulta.consultaId;
    await enviar({ nombre: 'Pedro Arce', motivo: 'rifa' });
    const auth = ['Authorization', `Bearer ${await tokenAdmin()}`];
    const atender = (consultaId, datos) =>
      request(app).patch(`/api/consultas/${consultaId}`).set(...auth).send(datos);

    const lista = await request(app).get('/api/consultas?search=Pedro').set(...auth);
    expect(lista.body.pagination.total).toBe(1);

    const nota = await atender(id, { notaInterna: 'Revisar pago 4' });
    expect(nota.body.consulta).toMatchObject({ estado: 'NUEVA', notaInterna: 'Revisar pago 4' });

    const resuelta = await atender(id, { estado: 'RESUELTA' });
    expect(resuelta.body.consulta.atendidaEn).toBeTruthy();
    expect(resuelta.body.consulta.notaInterna).toBe('Revisar pago 4');

    const resumen = await request(app).get('/api/consultas/resumen').set(...auth);
    expect(resumen.body).toEqual({
      porEstado: { NUEVA: 1, EN_PROCESO: 0, RESUELTA: 1 },
      total: 2
    });
    expect(await prisma.auditoria.count({ where: { accion: 'ATENDER_CONSULTA' } })).toBe(1);

    expect((await atender(id, {})).status).toBe(400);
    expect((await atender(9999, { estado: 'NUEVA' })).status).toBe(404);
  });
});
