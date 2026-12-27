const HORA_MS = 3_600_000;
const SALTO = '\r\n';

const sello = (fecha) => new Date(fecha).toISOString().replace(/[-:]|\.\d{3}/g, '');
const escapar = (texto) =>
  String(texto ?? '')
    .replace(/[\\;,]/g, '\\$&')
    .replace(/\r?\n/g, '\\n');

/** El formato pide líneas de 75 octetos como máximo: las siguientes empiezan con un espacio. */
function plegar(linea) {
  const octetos = new TextEncoder();
  const partes = [''];
  let largo = 0;
  for (const letra of linea) {
    const peso = octetos.encode(letra).length;
    if (largo + peso > 74) {
      partes.push(' ');
      largo = 1;
    }
    partes[partes.length - 1] += letra;
    largo += peso;
  }
  return partes.join(SALTO);
}

function evento({ id, titulo, detalle, fecha, enlace }) {
  return [
    'BEGIN:VEVENT',
    `UID:${id}@rifas-solidarias`,
    `DTSTAMP:${sello(Date.now())}`,
    `DTSTART:${sello(fecha)}`,
    `DTEND:${sello(new Date(fecha).getTime() + HORA_MS)}`,
    `SUMMARY:${escapar(titulo)}`,
    `DESCRIPTION:${escapar(detalle)}`,
    `URL:${enlace}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    'TRIGGER:-PT2H',
    `DESCRIPTION:${escapar(titulo)}`,
    'END:VALARM',
    'END:VEVENT',
  ];
}

/** Texto `.ics` que entienden Google Calendar, Outlook y el calendario del teléfono. */
export function crearIcs(eventos) {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rifas Solidarias//Calendario//ES',
    'CALSCALE:GREGORIAN',
    ...eventos.flatMap(evento),
    'END:VCALENDAR',
    '',
  ]
    .map(plegar)
    .join(SALTO);
}

/** Evento con el cierre de una rifa: ese día terminan las ventas y queda lista para el sorteo. */
export function eventoCierre(rifa) {
  const enlace = `${window.location.origin}/rifas/${rifa.rifaId}`;
  return {
    id: `cierre-${rifa.rifaId}`,
    titulo: `Cierra la rifa «${rifa.nombre}»`,
    detalle: `Último momento para tener tus números. Después del cierre se realiza el sorteo.\n${enlace}`,
    fecha: rifa.fechaFin,
    enlace,
  };
}

export function descargar(contenido, nombre) {
  const url = URL.createObjectURL(contenido);
  const enlace = Object.assign(document.createElement('a'), { href: url, download: nombre });
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function descargarIcs(eventos, nombre) {
  descargar(new Blob([crearIcs(eventos)], { type: 'text/calendar;charset=utf-8' }), `${nombre}.ics`);
}
