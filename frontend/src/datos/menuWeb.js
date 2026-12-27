import {
  CircleHelp,
  Gauge,
  Gift,
  Handshake,
  HeartHandshake,
  Megaphone,
  MessageCircle,
  Newspaper,
  ShieldCheck,
  Ticket,
  Timer,
  Trophy,
} from 'lucide-react';

/** Menú de la web pública. Cada grupo tiene uno de los colores del logo. */
export const MENU_WEB = [
  {
    id: 'participar',
    texto: 'Participar',
    icono: Ticket,
    acento: 'acento-verde',
    lema: 'Elige tu número y apoya una causa',
    accion: { texto: 'Ver las rifas', to: '/explorar' },
    enlaces: [
      { texto: 'Catálogo de rifas', detalle: 'Premios, precios y números libres', to: '/explorar', icono: Gift },
      { texto: 'Cierran pronto', detalle: 'Las que terminan en 48 horas', to: '/explorar?urgente=1', icono: Timer },
      { texto: 'Cómo funciona', detalle: 'De la reserva al premio, en cuatro pasos', to: '/como-funciona', icono: Gauge },
    ],
  },
  {
    id: 'causas',
    texto: 'Causas y sorteos',
    icono: HeartHandshake,
    acento: 'acento-ambar',
    lema: 'Mira a quién ayudas y quién ganó',
    accion: { texto: 'Ver las causas', to: '/causas' },
    enlaces: [
      { texto: 'Causas solidarias', detalle: 'Proyectos que reciben la recaudación', to: '/causas', icono: HeartHandshake },
      { texto: 'Novedades', detalle: 'Avances y entregas de cada causa', to: '/novedades', icono: Newspaper },
      { texto: 'Sorteos y ganadores', detalle: 'Resultados públicos de cada rifa', to: '/sorteos', icono: Trophy },
      { texto: 'Garantías', detalle: 'Cómo cuidamos tu dinero y tus datos', to: '/garantias', icono: ShieldCheck },
    ],
  },
  {
    id: 'organizar',
    texto: 'Organizar y ayuda',
    icono: Megaphone,
    acento: 'acento-petroleo',
    lema: 'Lleva tu campaña a la plataforma',
    accion: { texto: 'Organizar una rifa', to: '/organizar' },
    enlaces: [
      { texto: 'Organizar una rifa', detalle: 'Requisitos y proceso de aprobación', to: '/organizar', icono: Handshake },
      { texto: 'Preguntas frecuentes', detalle: 'Respuestas sobre pagos y sorteos', to: '/preguntas-frecuentes', icono: CircleHelp },
      { texto: 'Contacto', detalle: 'Escríbenos por WhatsApp o correo', to: '/contacto', icono: MessageCircle },
    ],
  },
];
