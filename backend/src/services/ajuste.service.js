import * as ajusteRepo from '../repositories/ajuste.repository.js';
import { withTransaction } from '../repositories/transaction.js';
import { CLAVES_AJUSTE } from '../validators/ajuste.validator.js';
import { registrar as registrarAuditoria } from './auditoria.service.js';

/** Bolivia es siempre UTC-4. */
const hoyEnBolivia = () => new Date(Date.now() - 4 * 3_600_000).toISOString().slice(0, 10);

async function leer(claves, db) {
  const filas = await ajusteRepo.findAjustes(claves, db);
  return Object.fromEntries(
    filas.map(({ clave, valor, actualizadoEn }) => [
      clave,
      { valor: JSON.parse(valor), actualizadoEn }
    ])
  );
}

function anuncioVigente(anuncio, hoy = hoyEnBolivia()) {
  if (!anuncio?.activo) return null;
  if (anuncio.desde && anuncio.desde > hoy) return null;
  if (anuncio.hasta && anuncio.hasta < hoy) return null;
  const { texto, enlace, boton, color } = anuncio;
  return { texto, enlace, boton, color };
}

/** Lo que puede ver cualquiera: contacto y anuncio vigente. */
export async function obtenerPublicos() {
  const { contacto, anuncio } = await leer(['contacto', 'anuncio']);
  return { contacto: contacto?.valor ?? null, anuncio: anuncioVigente(anuncio?.valor) };
}

export async function obtenerCobro() {
  const { cobro } = await leer(['cobro']);
  return { cobro: cobro?.valor ?? null };
}

export async function obtenerTodos() {
  return { ajustes: await leer(CLAVES_AJUSTE) };
}

/** Deja constancia de qué campos cambiaron, sin copiar datos de cobro en la bitácora. */
function auditar(tx, usuarioId, clave, accion, detalle) {
  return registrarAuditoria(tx, {
    usuarioId,
    entidad: 'ajuste',
    entidadId: CLAVES_AJUSTE.indexOf(clave) + 1,
    accion,
    detalle: { seccion: clave, ...detalle }
  });
}

export async function guardarAjuste(usuarioId, clave, valor) {
  return withTransaction(async (tx) => {
    const previo = (await leer([clave], tx))[clave]?.valor ?? {};
    const campos = Object.keys(valor).filter(
      (campo) => JSON.stringify(valor[campo]) !== JSON.stringify(previo[campo])
    );
    const fila = await ajusteRepo.upsertAjuste(clave, JSON.stringify(valor), tx);
    if (campos.length > 0) await auditar(tx, usuarioId, clave, 'ACTUALIZAR_AJUSTE', { campos });
    return { clave, valor, actualizadoEn: fila.actualizadoEn };
  });
}

export async function restablecerAjuste(usuarioId, clave) {
  return withTransaction(async (tx) => {
    const { count } = await ajusteRepo.deleteAjuste(clave, tx);
    if (count > 0) await auditar(tx, usuarioId, clave, 'RESTABLECER_AJUSTE');
    return { message: 'Se restablecieron los valores iniciales.' };
  });
}
