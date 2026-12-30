import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './seed.js';
import { APELLIDOS, BARRIOS, CAUSAS, MENSAJES, NOMBRES, ORGANIZADORES, RIFAS } from './santacruz/datos.js';

const prisma = new PrismaClient();
const DIA = 24 * 60 * 60 * 1000;
const METODOS = ['TRANSFERENCIA_QR', 'TRANSFERENCIA_BANCARIA', 'EFECTIVO'];

async function asegurarUsuario(datos, passwordHash, roles) {
  const base = { ...datos, passwordHash, activo: true };
  const usuario =
    (await prisma.usuario.findUnique({ where: { email: datos.email } })) ??
    (await prisma.usuario.create({ data: base }));
  for (const nombre of roles) {
    const rol = await prisma.rol.findUnique({ where: { nombre } });
    if (!rol) continue;
    await prisma.rolUsuario.upsert({
      where: { usuarioId_rolId: { usuarioId: usuario.usuarioId, rolId: rol.rolId } },
      update: {},
      create: { usuarioId: usuario.usuarioId, rolId: rol.rolId }
    });
  }
  return usuario;
}

function persona(n) {
  return {
    nombres: NOMBRES[(n * 7) % NOMBRES.length],
    apellidos: `${APELLIDOS[(n * 3) % APELLIDOS.length]} ${APELLIDOS[(n * 5 + 2) % APELLIDOS.length]}`
  };
}

async function sembrarGente(passwordHash) {
  const organizadores = [];
  for (const [i, o] of ORGANIZADORES.entries()) {
    organizadores.push(
      await asegurarUsuario(
        { alias: `Ejemplo_${o.alias}`, email: `organizador${i + 1}@ejemplo.test`, telefono: `+${59170000000 + i}`, nombres: o.nombres, apellidos: o.apellidos },
        passwordHash,
        ['PARTICIPANTE', 'ORGANIZADOR']
      )
    );
  }
  const participantes = [];
  for (let n = 1; n <= 24; n += 1) {
    const p = persona(n);
    participantes.push(
      await asegurarUsuario(
        { alias: `Ejemplo_${p.nombres}${n}`, email: `participante${n}@ejemplo.test`, telefono: `+${59170000100 + n}`, ...p },
        passwordHash,
        ['PARTICIPANTE']
      )
    );
  }
  return { organizadores, participantes };
}

async function sembrarRifa(def, causas, organizadores, participantes, adminId) {
  if (await prisma.rifa.findFirst({ where: { nombre: def.nombre } })) return;
  const ahora = Date.now();
  const barrio = BARRIOS[RIFAS.indexOf(def) % BARRIOS.length];
  const rifa = await prisma.rifa.create({
    data: {
      usuarioCreadorId: organizadores[def.org].usuarioId,
      causaId: causas[def.causa].causaId,
      nombre: def.nombre,
      descripcion: `Rifa solidaria de ejemplo con entrega de premios en ${barrio}, Santa Cruz de la Sierra. Dato de ejemplo para pruebas.`,
      precioTicket: def.precio.toFixed(2),
      cantidadTickets: def.tickets,
      fechaInicio: new Date(ahora + def.dias[0] * DIA),
      fechaFin: new Date(ahora + def.dias[1] * DIA),
      estado: def.estado
    }
  });
  await prisma.premio.createMany({
    data: def.premios.map(([nombre, descripcion, valor]) => ({ rifaId: rifa.rifaId, nombre, descripcion, valor: valor.toFixed(2), activo: true }))
  });
  await prisma.ticket.createMany({
    data: Array.from({ length: def.tickets }, (_, i) => ({ rifaId: rifa.rifaId, numeroTicket: i + 1, estado: 'DISPONIBLE' }))
  });
  // Compras de a 1 a 5 números, repartidas entre los participantes.
  let siguiente = 1;
  let c = 0;
  while (siguiente <= def.vendidos) {
    const cant = Math.min((c % 5) + 1, def.vendidos - siguiente + 1);
    const numeros = Array.from({ length: cant }, (_, k) => siguiente + k);
    const comprador = participantes[(c * 5 + def.causa) % participantes.length];
    const pago = await prisma.pago.create({
      data: {
        rifaId: rifa.rifaId,
        usuarioId: comprador.usuarioId,
        verificadoPorId: adminId,
        monto: (def.precio * cant).toFixed(2),
        metodo: METODOS[c % METODOS.length],
        referencia: `EJ-${rifa.rifaId}-${1000 + c}`,
        estado: 'CONFIRMADO',
        fecha: new Date(Math.min(ahora - 60 * 60 * 1000, ahora + (def.dias[0] + 1 + (c % 4)) * DIA))
      }
    });
    await prisma.ticket.updateMany({
      where: { rifaId: rifa.rifaId, numeroTicket: { in: numeros } },
      data: { estado: 'VENDIDO', usuarioId: comprador.usuarioId, pagoId: pago.pagoId }
    });
    siguiente += cant;
    c += 1;
  }
  if (def.estado !== 'FINALIZADA') {
    // Una reserva pendiente y un pago por revisar para probar el panel.
    const libres = [def.vendidos + 1, def.vendidos + 2];
    const comprador = participantes[(def.causa + 3) % participantes.length];
    const pago = await prisma.pago.create({
      data: { rifaId: rifa.rifaId, usuarioId: comprador.usuarioId, monto: (def.precio * 2).toFixed(2), metodo: 'TRANSFERENCIA_QR', referencia: `EJ-PEND-${rifa.rifaId}`, estado: 'PENDIENTE' }
    });
    await prisma.ticket.updateMany({
      where: { rifaId: rifa.rifaId, numeroTicket: { in: libres } },
      data: { estado: 'RESERVADO', usuarioId: comprador.usuarioId, pagoId: pago.pagoId, reservadoHasta: new Date(ahora + 15 * 60 * 1000) }
    });
  }
  if (def.sorteo) {
    const premios = await prisma.premio.findMany({ where: { rifaId: rifa.rifaId }, orderBy: { premioId: 'asc' } });
    let primero = null;
    for (const [i, premio] of premios.entries()) {
      const ganador = await prisma.ticket.findFirst({ where: { rifaId: rifa.rifaId, numeroTicket: 7 + i * 11 } });
      primero ??= ganador;
      await prisma.premio.update({ where: { premioId: premio.premioId }, data: { ticketGanadorId: ganador.ticketId, reclamado: i === 0, datosEntrega: i === 0 ? 'Entregado con acta firmada (ejemplo)' : null } });
    }
    await prisma.sorteo.create({
      data: { rifaId: rifa.rifaId, ticketGanadorId: primero.ticketId, realizadoPorId: organizadores[def.org].usuarioId, fecha: new Date(ahora + (def.dias[1] + 1) * DIA), observacion: 'Sorteo público de ejemplo, transmitido en vivo.' }
    });
  }
}

async function main() {
  await runSeed(prisma);
  const passwordHash = await bcrypt.hash(process.env.SEED_DEMO_PASSWORD || 'Demo1234!', 10);
  const admin = await prisma.usuario.findFirst({ where: { roles: { some: { rol: { nombre: 'ADMINISTRADOR' } } } } });
  const adminId = admin?.usuarioId ?? null;
  const causas = [];
  for (const c of CAUSAS) {
    causas.push((await prisma.causaSolidaria.findFirst({ where: { nombre: c.nombre } })) ?? (await prisma.causaSolidaria.create({ data: c })));
  }
  const { organizadores, participantes } = await sembrarGente(passwordHash);
  for (const def of RIFAS) await sembrarRifa(def, causas, organizadores, participantes, adminId);

  if (!(await prisma.mensajeApoyo.findFirst({ where: { texto: MENSAJES[0] } }))) {
    await prisma.mensajeApoyo.createMany({
      data: MENSAJES.map((texto, i) => ({
        usuarioId: participantes[i].usuarioId,
        causaId: causas[i % causas.length].causaId,
        texto,
        estado: i === 4 ? 'PENDIENTE' : 'PUBLICADO'
      }))
    });
  }
  console.log('Seed de Santa Cruz (datos de ejemplo) ejecutado.');
}

main()
  .catch((e) => { console.error('Error en el seed de Santa Cruz:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
