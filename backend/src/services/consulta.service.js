import { AppError } from '../utils/AppError.js';
import * as consultaRepo from '../repositories/consulta.repository.js';
import { withTransaction } from '../repositories/transaction.js';
import { registrar as registrarAuditoria } from './auditoria.service.js';
import { ESTADOS_CONSULTA } from '../validators/consulta.validator.js';

/** Lo que ve quien escribió la consulta: sin nota interna ni responsable. */
function formatPropia(c) {
  return {
    consultaId: c.consultaId,
    motivo: c.motivo,
    mensaje: c.mensaje,
    estado: c.estado,
    creadoEn: c.creadoEn,
    atendidaEn: c.atendidaEn
  };
}

function formatCompleta(c) {
  return {
    ...formatPropia(c),
    nombre: c.nombre,
    contacto: c.contacto,
    notaInterna: c.notaInterna,
    usuario: c.usuario ?? null,
    responsable: c.responsable ?? null
  };
}

function paginar({ page, limit }, total) {
  return { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) };
}

export async function enviarConsulta(usuario, { sitioWeb, ...datos }) {
  const message = 'Recibimos tu consulta.';
  // Al robot se le responde igual, para que no sepa que se descartó.
  if (sitioWeb) return { message };
  const creada = await consultaRepo.createConsulta({
    ...datos,
    usuarioId: usuario?.usuarioId ?? null
  });
  return { message, consulta: formatPropia(creada) };
}

export async function listarMisConsultas(usuarioId, query) {
  const { items, total } = await consultaRepo.findConsultasDeUsuario({ usuarioId, ...query });
  return { items: items.map(formatPropia), pagination: paginar(query, total) };
}

export async function listarConsultas(query) {
  const { items, total } = await consultaRepo.findConsultasPaginated(query);
  return { items: items.map(formatCompleta), pagination: paginar(query, total) };
}

export async function resumirConsultas() {
  const conteo = await consultaRepo.countConsultasPorEstado();
  const porEstado = Object.fromEntries(ESTADOS_CONSULTA.map((e) => [e, conteo[e] ?? 0]));
  return { porEstado, total: Object.values(porEstado).reduce((a, b) => a + b, 0) };
}

export async function atenderConsulta(responsableId, consultaId, cambios) {
  return withTransaction(async (tx) => {
    const previa = await consultaRepo.findConsultaById(consultaId, tx);
    if (!previa) {
      throw new AppError(404, 'CONSULTA_NOT_FOUND', 'Consulta no encontrada.');
    }
    const estado = cambios.estado ?? previa.estado;
    const cambiaEstado = estado !== previa.estado;
    const consulta = await consultaRepo.updateConsulta(
      consultaId,
      {
        ...(cambios.notaInterna !== undefined ? { notaInterna: cambios.notaInterna || null } : {}),
        ...(cambiaEstado ? { estado, atendidaEn: estado === 'RESUELTA' ? new Date() : null } : {}),
        responsableId
      },
      tx
    );
    if (cambiaEstado) {
      await registrarAuditoria(tx, {
        usuarioId: responsableId,
        entidad: 'consulta',
        entidadId: consultaId,
        accion: 'ATENDER_CONSULTA',
        detalle: { de: previa.estado, a: estado }
      });
    }
    return { consulta: formatCompleta(consulta) };
  });
}
