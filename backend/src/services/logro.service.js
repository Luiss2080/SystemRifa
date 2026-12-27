import { formatDecimal } from '../utils/money.js';
import { findActividad } from '../repositories/logro.repository.js';

export async function obtenerActividad(usuarioId) {
  const { usuario, vendidos, aporte, premios, mensajes, favoritas } = await findActividad(usuarioId);
  return {
    actividad: {
      numeros: vendidos.length,
      rifas: new Set(vendidos.map((t) => t.rifaId)).size,
      causas: new Set(vendidos.map((t) => t.rifa.causaId).filter(Boolean)).size,
      aporte: formatDecimal(aporte ?? 0),
      premios,
      mensajes,
      favoritas,
      miembroDesde: usuario.creadoEn
    }
  };
}
