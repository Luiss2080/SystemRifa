import { Bell, PanelLeft, Search, UserRound, Zap } from 'lucide-react';

export const INICIAR_RECORRIDO = 'iniciar-recorrido';

/** Cada paso ilumina el elemento con ese `data-guia`. Los que no se ven en pantalla se saltan. */
export const PASOS = [
  {
    guia: 'menu',
    icono: PanelLeft,
    acento: 'acento-verde',
    titulo: 'Todo está en este menú',
    texto: 'Los módulos van por categorías. Puedes plegar cada una o dejar solo los iconos.',
  },
  {
    guia: 'buscador',
    icono: Search,
    acento: 'acento-ambar',
    titulo: 'Busca sin dar vueltas',
    texto: 'Escribe el nombre de un módulo y entra directo.',
  },
  {
    guia: 'accion',
    icono: Zap,
    acento: 'acento-petroleo',
    titulo: 'Tu atajo principal',
    texto: 'Este botón te lleva a lo que más se usa con tu cuenta.',
  },
  {
    guia: 'avisos',
    icono: Bell,
    acento: 'acento-ambar',
    titulo: 'Aquí llegan tus avisos',
    texto: 'Pagos, solicitudes y sorteos. El número indica los que no leíste.',
  },
  {
    guia: 'cuenta',
    icono: UserRound,
    acento: 'acento-verde',
    titulo: 'Tu cuenta',
    texto: 'Cambia tus datos, sal de la sesión o repite este recorrido cuando quieras.',
  },
];
