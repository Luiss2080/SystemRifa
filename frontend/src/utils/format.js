/**
 * Convierte un string decimal (ej. "25.50") o entero a centavos exactos sin aritmética flotante.
 */
export function aCentavos(valor) {
  if (valor === null || valor === undefined || valor === '') return 0;
  const texto = String(valor).trim().replace(',', '.');
  const negativo = texto.startsWith('-');
  const limpio = negativo ? texto.slice(1) : texto;
  const [enteros = '0', decimales = ''] = limpio.split('.');
  const decPadded = `${decimales}00`.slice(0, 2);
  const centavos = Number.parseInt(enteros || '0', 10) * 100 + Number.parseInt(decPadded, 10);
  if (Number.isNaN(centavos)) return 0;
  return negativo ? -centavos : centavos;
}

export function deCentavos(centavos) {
  const n = Math.trunc(Number(centavos) || 0);
  const negativo = n < 0;
  const abs = Math.abs(n);
  const enteros = Math.floor(abs / 100);
  const dec = String(abs % 100).padStart(2, '0');
  return `${negativo ? '-' : ''}${enteros}.${dec}`;
}

/** Entero con punto de miles: 1440 pasa a «1.440». */
export function formatearEntero(valor) {
  return String(Math.round(Number(valor) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/** Monto al estilo boliviano, sin moneda: «5.215,00». Para hojas de cálculo y columnas en Bs. */
export function formatearMonto(valor) {
  const [enteros, dec] = deCentavos(aCentavos(valor)).split('.');
  return `${enteros.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${dec}`;
}

/** Monto con moneda y espacio duro, para que nunca se parta en dos líneas: «Bs 5.215,00». */
export function formatearBs(valor) {
  return `Bs\u00a0${formatearMonto(valor)}`;
}

/** Igual que `formatearBs`, sin los centavos cuando son cero: «Bs 5.215». */
export function formatearBsCorto(valor) {
  return formatearBs(valor).replace(/,00$/, '');
}

/** Pasa al formato actual los montos de avisos guardados antes: «Bs 1200.50» a «Bs 1.200,50». */
export function montosLegibles(texto) {
  return String(texto ?? '').replace(/Bs\s(\d[\d,]*\.\d{2})(?!\d)/g, (_, monto) =>
    formatearBs(monto.replace(/,/g, ''))
  );
}

export function multiplicarMontoBs(precioDecimal, cantidad) {
  return deCentavos(aCentavos(precioDecimal) * Math.max(0, Math.trunc(Number(cantidad) || 0)));
}

export function sumarMontosBs(listaValores) {
  const totalCentavos = (listaValores || []).reduce((acc, v) => acc + aCentavos(v), 0);
  return deCentavos(totalCentavos);
}

const fmtFechaHora = new Intl.DateTimeFormat('es-BO', {
  timeZone: 'America/La_Paz',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const fmtFechaCorta = new Intl.DateTimeFormat('es-BO', {
  timeZone: 'America/La_Paz',
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function formatearFecha(isoUtc) {
  if (!isoUtc) return '—';
  const fecha = new Date(isoUtc);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fmtFechaHora.format(fecha);
}

export function formatearFechaCorta(isoUtc) {
  if (!isoUtc) return '—';
  const fecha = new Date(isoUtc);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fmtFechaCorta.format(fecha);
}

/**
 * Convierte una fecha ISO UTC al formato requerido por `<input type="datetime-local">` en America/La_Paz (UTC-4).
 */
export function aDatetimeLocalLaPaz(isoUtc) {
  if (!isoUtc) return '';
  const fecha = new Date(isoUtc);
  if (Number.isNaN(fecha.getTime())) return '';
  // America/La_Paz no usa horario de verano (siempre UTC-4)
  const localMs = fecha.getTime() - 4 * 60 * 60 * 1000;
  return new Date(localMs).toISOString().slice(0, 16);
}

export function deDatetimeLocalLaPazAUtcIso(valorLocal) {
  if (!valorLocal) return null;
  // Interpreta explícitamente en -04:00
  const fecha = new Date(`${valorLocal}:00-04:00`);
  if (Number.isNaN(fecha.getTime())) return null;
  return fecha.toISOString();
}


/** Texto en minúsculas y sin tildes, para comparar búsquedas. */
export function sinTildes(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim();
}

/** Tiempo que falta hasta una fecha: «3 días», «5 h», «12 min» o «Cerrada». */
export function tiempoRestante(isoUtc, ahora = Date.now()) {
  const minutos = Math.floor((new Date(isoUtc).getTime() - ahora) / 60_000);
  if (Number.isNaN(minutos)) return '—';
  if (minutos <= 0) return 'Cerrada';
  if (minutos < 60) return `${minutos} min`;
  if (minutos < 48 * 60) return `${Math.floor(minutos / 60)} h`;
  return `${Math.floor(minutos / (60 * 24))} días`;
}

/** Nombre completo de una cuenta o, si no lo hay, su alias. */
export function nombrePersona(usuario) {
  if (!usuario) return 'Sin datos';
  return [usuario.nombres, usuario.apellidos].filter(Boolean).join(' ') || `@${usuario.alias}`;
}

/** Parte de un total, de 0 a 1. Sin total la parte es 0, nunca un valor inventado. */
export function parteDe(valor, total) {
  const todo = Number(total);
  return todo > 0 ? Math.min(1, Math.max(0, Number(valor) / todo)) : 0;
}
