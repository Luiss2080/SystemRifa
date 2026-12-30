import { CreditCard, Gift, Megaphone, MessageCircleQuestion, Trophy, UserRound } from 'lucide-react';

const SALUDO = 'Hola, {nombre}. Te escribimos de Rifas Solidarias por tu consulta. ';

/** Motivos de una consulta. `respuestas` son textos sugeridos `[título, texto]` para quien atiende. */
export const MOTIVOS = [
  {
    id: 'pago',
    texto: 'Mi pago',
    icono: CreditCard,
    ejemplo: 'Cuéntanos la rifa, la fecha y la referencia de tu comprobante.',
    respuestas: [
      ['Pedir la referencia', `${SALUDO}¿Nos envías la referencia y la fecha del comprobante para ubicar tu pago?`],
      ['Dónde ver el estado', `${SALUDO}El estado de tu pago aparece en «Mis pagos». Cuando se revisa, también te llega un aviso.`],
    ],
  },
  {
    id: 'premio',
    texto: 'Mi premio',
    icono: Trophy,
    ejemplo: 'Indica la rifa y tu número ganador.',
    respuestas: [
      ['Coordinar la entrega', `${SALUDO}Queremos coordinar la entrega de tu premio. ¿Qué día y a qué hora te queda bien?`],
      ['Pedir el número', `${SALUDO}¿Nos indicas la rifa y tu número ganador para revisarlo?`],
    ],
  },
  {
    id: 'rifa',
    texto: 'Una rifa',
    icono: Gift,
    ejemplo: '¿Qué quieres saber de la rifa?',
    respuestas: [
      ['Dónde ver los datos', `${SALUDO}En la página de la rifa están el premio, el precio, la fecha de cierre y los números libres.`],
      ['Pedir detalles', `${SALUDO}¿Sobre cuál rifa es tu consulta y qué te gustaría saber?`],
    ],
  },
  {
    id: 'organizar',
    texto: 'Organizar',
    icono: Megaphone,
    ejemplo: 'Cuéntanos la causa, los premios y cuándo te gustaría empezar.',
    respuestas: [
      ['Cómo empezar', `${SALUDO}Para organizar una rifa, crea tu cuenta y envía una solicitud con la causa, los premios, el precio y las fechas.`],
      ['Pedir detalles', `${SALUDO}¿Nos cuentas para qué causa es y qué premios tienes pensados?`],
    ],
  },
  {
    id: 'cuenta',
    texto: 'Mi cuenta',
    icono: UserRound,
    ejemplo: '¿Qué ocurre al ingresar o al cambiar tus datos?',
    respuestas: [
      ['Pedir el alias', `${SALUDO}¿Nos indicas tu alias para revisar la cuenta? Nunca nos envíes tu contraseña.`],
      ['Cambiar los datos', `${SALUDO}Puedes cambiar tus datos y tu contraseña en «Mi perfil».`],
    ],
  },
  {
    id: 'otro',
    texto: 'Otro tema',
    icono: MessageCircleQuestion,
    ejemplo: 'Cuéntanos en qué podemos ayudarte.',
    respuestas: [
      ['Pedir detalles', `${SALUDO}¿Nos das un poco más de detalle para poder ayudarte?`],
      ['En revisión', `${SALUDO}La estamos revisando y te respondemos por este medio.`],
    ],
  },
];

export const motivoPorId = (id) => MOTIVOS.find((m) => m.id === id) ?? MOTIVOS.at(-1);

export const ESTADOS = [
  { id: 'NUEVA', texto: 'Nueva' },
  { id: 'EN_PROCESO', texto: 'En proceso' },
  { id: 'RESUELTA', texto: 'Resuelta' },
];

export const esCorreo = (contacto) => contacto.includes('@');

/** Número para `wa.me`. A los celulares de Bolivia les añade el código del país. */
export function numeroWhatsApp(contacto) {
  const digitos = contacto.replace(/\D/g, '');
  return digitos.length === 8 ? `591${digitos}` : digitos;
}
