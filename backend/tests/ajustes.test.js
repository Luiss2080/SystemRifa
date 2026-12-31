import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/config/prisma.js';
import { resetDb } from './helpers/resetDb.js';

const COBRO = {
  qr: '',
  banco: 'Banco de Prueba',
  titular: 'Titular de Prueba',
  cuenta: '000-111',
  instrucciones: ''
};
const CONTACTO = {
  whatsapp: '59170000000',
  correo: 'prueba@ejemplo.com',
  ciudad: 'Santa Cruz',
  horario: { semana: [8, 18], sabado: null, domingo: null },
  facebook: '',
  instagram: 'https://www.instagram.com/prueba',
  tiktok: '',
  x: 'https://x.com/prueba'
};
const ANUNCIO = {
  texto: 'Rifa nueva esta semana',
  enlace: '/explorar',
  boton: 'Ver',
  color: 'ambar',
  desde: '',
  hasta: '',
  activo: true
};

let auth;

async function sesion(email, password) {
  const { body } = await request(app).post('/api/auth/login').send({ email, password });
  return ['Authorization', `Bearer ${body.accessToken}`];
}

const guardar = (clave, valor, con = auth) =>
  request(app).put(`/api/ajustes/${clave}`).set(...con).send(valor);

async function publicos() {
  const res = await request(app).get('/api/ajustes');
  expect(res.status).toBe(200);
  return res.body;
}

describe('Ajustes del sitio', () => {
  beforeEach(async () => {
    await resetDb();
    auth = await sesion(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('los datos de cobro no son públicos y sin valores no inventa nada', async () => {
    expect(await publicos()).toEqual({ contacto: null, anuncio: null });
    expect((await guardar('cobro', COBRO)).status).toBe(200);

    expect(JSON.stringify(await publicos())).not.toContain('000-111');
    expect((await request(app).get('/api/ajustes/cobro')).status).toBe(401);
    const res = await request(app).get('/api/ajustes/cobro').set(...auth);
    expect(res.body.cobro).toEqual(COBRO);

    const evento = await prisma.auditoria.findFirst({ where: { accion: 'ACTUALIZAR_AJUSTE' } });
    expect(JSON.stringify(evento.detalle)).toContain('cuenta');
    expect(JSON.stringify(evento.detalle)).not.toContain('000-111');
  });

  it('solo administración puede guardar', async () => {
    const datos = {
      alias: 'ana_aj',
      email: 'ana@ejemplo.com',
      nombres: 'Ana',
      apellidos: 'Rojas',
      password: 'Password123'
    };
    expect((await request(app).post('/api/auth/registro').send(datos)).status).toBe(201);
    const suya = await sesion(datos.email, datos.password);
    expect((await guardar('contacto', CONTACTO, suya)).status).toBe(403);
    expect((await request(app).get('/api/ajustes/todos').set(...suya)).status).toBe(403);
  });

  it.each([
    ['clave desconocida', 'otra', {}],
    ['campo de más', 'contacto', { ...CONTACTO, extra: 1 }],
    ['red de otro dominio', 'contacto', { ...CONTACTO, facebook: 'https://facebook.com.malo.example/x' }],
    ['horario al revés', 'contacto', { ...CONTACTO, horario: { ...CONTACTO.horario, semana: [18, 8] } }],
    ['cobro incompleto', 'cobro', { ...COBRO, cuenta: '' }],
    ['imagen no permitida', 'cobro', { ...COBRO, qr: 'data:image/svg+xml;base64,PHN2Zz4=' }],
    ['enlace a otro sitio', 'anuncio', { ...ANUNCIO, enlace: '//malo.example' }],
    ['enlace con código', 'anuncio', { ...ANUNCIO, enlace: 'javascript:alert(1)' }]
  ])('rechaza: %s', async (_caso, clave, valor) => {
    expect((await guardar(clave, valor)).status).toBe(400);
    expect(await prisma.ajuste.count()).toBe(0);
  });

  it('publica el contacto y solo el anuncio vigente, y permite restablecer', async () => {
    expect((await guardar('contacto', CONTACTO)).status).toBe(200);
    expect((await guardar('anuncio', ANUNCIO)).status).toBe(200);
    const vista = await publicos();
    expect(vista.contacto).toEqual(CONTACTO);
    expect(vista.anuncio).toEqual({
      texto: ANUNCIO.texto,
      enlace: '/explorar',
      boton: 'Ver',
      color: 'ambar'
    });

    await guardar('anuncio', { ...ANUNCIO, hasta: '2020-01-01' });
    expect((await publicos()).anuncio).toBeNull();
    await guardar('anuncio', { ...ANUNCIO, desde: '2999-01-01' });
    expect((await publicos()).anuncio).toBeNull();

    const res = await request(app).delete('/api/ajustes/contacto').set(...auth);
    expect(res.status).toBe(200);
    expect((await publicos()).contacto).toBeNull();
  });
});
