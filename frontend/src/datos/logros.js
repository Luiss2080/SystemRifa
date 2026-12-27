import {
  CalendarHeart,
  Crown,
  Gem,
  Globe2,
  HandCoins,
  HeartHandshake,
  Heart,
  Layers,
  MessageCircleHeart,
  Rocket,
  Sprout,
  Ticket,
  TicketCheck,
  TreeDeciduous,
  Trees,
  Trophy,
} from 'lucide-react';
import { aCentavos } from '../utils/format.js';

const DIA = 86_400_000;

/** Insignias: se consiguen cuando `valor` alcanza `meta`, siempre con datos de la cuenta. */
const LOGROS = [
  { id: 'primer-numero', titulo: 'Primer número', detalle: 'Compra y confirma un número', icono: Ticket, meta: 1, valor: (a) => a.numeros },
  { id: 'cinco-numeros', titulo: 'Mano llena', detalle: 'Reúne 5 números confirmados', icono: TicketCheck, meta: 5, valor: (a) => a.numeros },
  { id: 'veinte-numeros', titulo: 'Talonario propio', detalle: 'Reúne 20 números confirmados', icono: Rocket, meta: 20, valor: (a) => a.numeros },
  { id: 'tres-rifas', titulo: 'Siempre presente', detalle: 'Participa en 3 rifas', icono: Layers, meta: 3, valor: (a) => a.rifas },
  { id: 'tres-causas', titulo: 'Tres causas', detalle: 'Apoya a 3 causas distintas', icono: HeartHandshake, meta: 3, valor: (a) => a.causas },
  { id: 'cinco-causas', titulo: 'Corazón abierto', detalle: 'Apoya a 5 causas distintas', icono: Globe2, meta: 5, valor: (a) => a.causas },
  { id: 'aporte-100', titulo: 'Aporte que suma', detalle: 'Llega a Bs 100 en pagos verificados', icono: HandCoins, meta: 100, enBs: true, valor: (a) => aCentavos(a.aporte) / 100 },
  { id: 'aporte-500', titulo: 'Gran aporte', detalle: 'Llega a Bs 500 en pagos verificados', icono: Gem, meta: 500, enBs: true, valor: (a) => aCentavos(a.aporte) / 100 },
  { id: 'primera-ganancia', titulo: 'Día de suerte', detalle: 'Gana un premio en un sorteo', icono: Trophy, meta: 1, valor: (a) => a.premios },
  { id: 'voz-solidaria', titulo: 'Voz solidaria', detalle: 'Publica un mensaje de apoyo', icono: MessageCircleHeart, meta: 1, valor: (a) => a.mensajes },
  { id: 'buen-ojo', titulo: 'Buen ojo', detalle: 'Guarda 3 rifas favoritas', icono: Heart, meta: 3, valor: (a) => a.favoritas },
  { id: 'un-anio', titulo: 'Un año juntos', detalle: 'Cumple 365 días con tu cuenta', icono: CalendarHeart, meta: 365, valor: (a) => Math.floor((Date.now() - new Date(a.miembroDesde)) / DIA) },
];

/** Niveles según las insignias conseguidas. */
export const NIVELES = [
  { nombre: 'Semilla', desde: 0, icono: Sprout },
  { nombre: 'Brote', desde: 2, icono: HeartHandshake },
  { nombre: 'Árbol', desde: 5, icono: TreeDeciduous },
  { nombre: 'Bosque', desde: 8, icono: Trees },
  { nombre: 'Leyenda', desde: 11, icono: Crown },
];

/** Insignias con su avance, nivel actual, el que sigue y la insignia más cercana. */
export function calcularLogros(actividad) {
  const logros = LOGROS.map((logro) => {
    const actual = Math.min(logro.meta, logro.valor(actividad));
    return { ...logro, actual, avance: actual / logro.meta, conseguido: actual >= logro.meta };
  });
  const conseguidos = logros.filter((l) => l.conseguido).length;
  const indice = NIVELES.findLastIndex(({ desde }) => conseguidos >= desde);
  const [cercano] = logros.filter((l) => !l.conseguido).sort((a, b) => b.avance - a.avance);
  return {
    logros,
    conseguidos,
    total: logros.length,
    indice,
    nivel: NIVELES[indice],
    siguiente: NIVELES[indice + 1],
    cercano,
  };
}
