import { sinTildes } from '../utils/format.js';

export const SALUDO =
  '¡Hola! Soy Boli, el bolillo de la suerte. Te ayudo a elegir una rifa, reservar números, pagar o publicar tu campaña. ¿Por dónde empezamos?';

/**
 * Temas que Boli sabe responder. `claves` son raíces de palabra sin tildes;
 * `rifas: true` añade las rifas abiertas en ese momento.
 */
const TEMAS = [
  {
    id: 'rifas',
    boton: 'Ver rifas abiertas',
    claves: ['rifa', 'premio', 'catalogo', 'dispon', 'abiert', 'ganar'],
    texto: 'Estas son las rifas abiertas que cierran antes. Entra a una para ver sus números libres.',
    rifas: true,
    enlace: { texto: 'Ver todo el catálogo', to: '/explorar' },
  },
  {
    id: 'precios',
    boton: 'Cuánto cuesta un número',
    claves: ['precio', 'cuesta', 'cuestan', 'cuanto', 'barat', 'caro', 'costo', 'valor', 'vale'],
    texto:
      'Cada rifa fija el precio de su número y lo ves antes de reservar. Crear tu cuenta no cuesta nada. Estas son las que cierran antes.',
    rifas: true,
    enlace: { texto: 'Comparar precios', to: '/explorar' },
  },
  {
    id: 'reservar',
    boton: 'Cómo reservo mis números',
    claves: ['reserv', 'numero', 'ticket', 'bolet', 'elegir', ' azar', 'minuto', 'venc'],
    texto:
      'Entra a una rifa, toca los números que quieras o pide números al azar, y pulsa «Reservar». Quedan bloqueados para ti durante 15 minutos mientras registras el pago.',
    enlace: { texto: 'Elegir una rifa', to: '/explorar' },
  },
  {
    id: 'pagar',
    boton: 'Cómo pago',
    claves: ['pag', 'qr', 'transfer', 'comprob', 'banco', 'verific', 'deposit', 'efectivo'],
    texto:
      'Paga por QR o transferencia y registra la referencia de tu comprobante. Administración lo revisa y te avisa. Solo los números con pago verificado entran al sorteo.',
    enlace: { texto: 'Ver mis pagos', to: '/mis-pagos' },
  },
  {
    id: 'sorteo',
    boton: 'Cómo se hace el sorteo',
    claves: ['sorteo', 'ganador', 'gane', 'resultado', 'transparen', 'trampa', 'confi', 'segur', 'estafa'],
    texto:
      'El sistema elige el número ganador al azar, con un generador criptográfico, solo entre los tickets pagados. El resultado queda publicado con el alias de quien ganó.',
    enlace: { texto: 'Ver sorteos y ganadores', to: '/sorteos' },
  },
  {
    id: 'organizar',
    boton: 'Quiero organizar una rifa',
    claves: ['organiz', 'crear una rifa', 'campa', 'solicit', 'publicar', 'fundacion', 'mi causa', 'propon'],
    texto:
      'Crea tu cuenta y envía una solicitud con la causa, los premios, el precio y las fechas. Administración la revisa y, cuando se aprueba, tu rifa aparece en el catálogo.',
    enlace: { texto: 'Ver los requisitos', to: '/organizar' },
  },
  {
    id: 'causas',
    boton: 'A quién ayudo',
    claves: ['causa', 'ayud', 'donar', 'benefic', 'solidari', 'dinero', 'destino', 'albergue'],
    texto:
      'Cada rifa está ligada a una causa: albergues, comedores, salud, educación y más. En la página de causas ves la meta de cada una y sus rifas.',
    enlace: { texto: 'Conocer las causas', to: '/causas' },
  },
  {
    id: 'cuenta',
    boton: 'Crear mi cuenta',
    claves: ['cuenta', 'registr', 'ingres', 'sesion', 'contrasen', 'clave', 'correo', 'alias', 'inscrib'],
    texto:
      'La cuenta es gratuita. Solo necesitas tus datos, un correo y un alias, que es lo único que se muestra en público si ganas.',
    enlace: { texto: 'Crear mi cuenta', to: '/registro' },
  },
  {
    id: 'privacidad',
    boton: 'Mis datos y privacidad',
    claves: ['privacidad', 'datos', 'seguro', 'segur', 'confian', 'estafa', 'anonim', 'publico'],
    texto:
      'Tus datos personales no se publican: si ganas, solo se muestra tu alias y el número. Los pagos los verifica el equipo antes de confirmar tus números.',
    enlace: { texto: 'Ver las garantías', to: '/garantias' },
  },
  {
    id: 'horario',
    boton: 'Horario de atención',
    claves: ['horario', 'que hora', 'atiend', 'atencion', 'abren', 'que dias', 'domingo', 'sabado'],
    texto: 'Este es el horario del equipo. La web y yo atendemos a toda hora.',
    enlace: { texto: 'Ver el horario completo', to: '/contacto' },
  },
  {
    id: 'ubicacion',
    boton: 'Dónde están',
    claves: ['donde esta', 'donde queda', 'ubica', 'direccion', 'oficina', 'ciudad', 'de donde', 'mapa'],
    texto: 'Las rifas y los sorteos se hacen en línea, así que participas desde donde estés.',
    enlace: { texto: 'Cómo contactarnos', to: '/contacto' },
  },
  {
    id: 'contacto',
    boton: 'Hablar con una persona',
    claves: ['contact', 'telefono', 'whatsapp', 'persona', 'humano', 'hablar', 'soporte', 'reclam', 'problema'],
    texto: 'Claro. Escríbenos por WhatsApp con el botón verde de esta esquina o mira los demás canales de atención.',
    enlace: { texto: 'Canales de contacto', to: '/contacto' },
  },
];

const CORTESIAS = [
  [/^(hola|buen[oa]s|hey|que tal|saludos)/, '¡Hola! Cuéntame qué necesitas o elige una de las opciones.'],
  [/^(gracias|muchas gracias|genial|perfecto|ok|listo)/, '¡Con gusto! Aquí estaré si te surge otra duda.'],
  [/(quien eres|como te llamas|eres un robot)/, 'Soy Boli, el asistente automático de Rifas Solidarias. Respondo dudas frecuentes y te llevo a la página que necesitas.'],
];

const SIN_RESPUESTA =
  'Esa no la sé responder. Prueba con otras palabras, elige una opción o escríbenos por WhatsApp y te atiende una persona.';

export const SUGERENCIAS = TEMAS.map(({ id, boton }) => ({ id, texto: boton }));

export function temaPorId(id) {
  return TEMAS.find((t) => t.id === id);
}

/** Palabras que aparecen en casi cualquier pregunta: valen menos que las propias de un tema. */
const GENERICAS = new Set(['cuanto', 'valor', 'vale', 'rifa', 'premio', 'numero', 'ticket', 'bolet', 'causa', 'cuenta']);

function puntuar(claves, texto) {
  return claves
    .filter((clave) => texto.includes(clave))
    .reduce((suma, clave) => suma + (GENERICAS.has(clave) ? 1 : 2), 0);
}

/** Busca el tema con más palabras en común con la pregunta. */
export function responder(pregunta) {
  const texto = sinTildes(pregunta);
  const mejor = TEMAS.map((tema) => ({
    tema,
    puntos: puntuar(tema.claves, texto),
  })).sort((a, b) => b.puntos - a.puntos)[0];
  if (mejor.puntos > 0) return mejor.tema;
  const cortesia = CORTESIAS.find(([patron]) => patron.test(texto));
  return { texto: cortesia ? cortesia[1] : SIN_RESPUESTA };
}
