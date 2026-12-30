import {
  aDatetimeLocalLaPaz,
  deDatetimeLocalLaPazAUtcIso,
  multiplicarMontoBs,
} from '../../utils/format.js';

export const PRECIO_MINIMO = 0.5;
export const TOPE_NUMEROS = 10_000;
const DIA = 24 * 3_600_000;

/** Valores del formulario: los de una solicitud existente o los de una nueva. */
export function valoresIniciales(solicitud) {
  if (!solicitud) {
    return {
      nombre: '',
      descripcion: '',
      causaId: '',
      precioTicket: '10',
      cantidadTickets: '100',
      fechaInicio: aDatetimeLocalLaPaz(new Date()),
      fechaFin: aDatetimeLocalLaPaz(new Date(Date.now() + 14 * DIA)),
    };
  }
  return {
    nombre: solicitud.nombre,
    descripcion: solicitud.descripcion || '',
    causaId: solicitud.causaId ? String(solicitud.causaId) : '',
    precioTicket: solicitud.precioTicket,
    cantidadTickets: String(solicitud.cantidadTickets),
    fechaInicio: aDatetimeLocalLaPaz(solicitud.fechaInicio),
    fechaFin: aDatetimeLocalLaPaz(solicitud.fechaFin),
  };
}

/** Datos listos para la API. */
export function aCuerpo(form) {
  return {
    nombre: form.nombre.trim(),
    descripcion: form.descripcion.trim() || null,
    precioTicket: Number(form.precioTicket),
    cantidadTickets: Number(form.cantidadTickets),
    fechaInicio: deDatetimeLocalLaPazAUtcIso(form.fechaInicio),
    fechaFin: deDatetimeLocalLaPazAUtcIso(form.fechaFin),
    causaId: form.causaId ? Number(form.causaId) : null,
  };
}

export function sumarDias(fechaLocal, dias) {
  const inicio = deDatetimeLocalLaPazAUtcIso(fechaLocal) ?? new Date();
  return aDatetimeLocalLaPaz(new Date(new Date(inicio).getTime() + dias * DIA));
}

/** Duración en texto, o `null` si las fechas no sirven. */
export function duracion({ fechaInicio, fechaFin }) {
  const ms =
    new Date(deDatetimeLocalLaPazAUtcIso(fechaFin)) -
    new Date(deDatetimeLocalLaPazAUtcIso(fechaInicio));
  if (!fechaInicio || !fechaFin || !(ms > 0)) return null;
  const horas = Math.max(1, Math.round(ms / 3_600_000));
  if (horas < 24) return horas === 1 ? '1 hora' : `${horas} horas`;
  const dias = Math.round(horas / 24);
  return dias === 1 ? '1 día' : `${dias} días`;
}

export const recaudacionMaxima = (form) =>
  multiplicarMontoBs(form.precioTicket || '0', form.cantidadTickets);

/** Errores de cada campo; el objeto queda vacío si todo está bien. */
export function revisar(form) {
  const errores = {};
  const cantidad = Number(form.cantidadTickets);
  if (form.nombre.trim().length < 3) errores.nombre = 'Escribe un nombre de al menos 3 letras.';
  if (!(Number(form.precioTicket) >= PRECIO_MINIMO))
    errores.precioTicket = 'El precio mínimo es Bs 0,50.';
  if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > TOPE_NUMEROS)
    errores.cantidadTickets = 'Elige entre 1 y 10,000 números.';
  if (!form.fechaInicio) errores.fechaInicio = 'Elige cuándo empieza.';
  if (!duracion(form)) errores.fechaFin = 'El cierre debe ser posterior al inicio.';
  else if (new Date(deDatetimeLocalLaPazAUtcIso(form.fechaFin)) <= new Date())
    errores.fechaFin = 'El cierre debe estar en el futuro.';
  return errores;
}
