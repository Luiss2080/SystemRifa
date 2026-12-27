import {
  Bike,
  Coffee,
  Gamepad2,
  Gift,
  Laptop,
  Refrigerator,
  ShoppingBasket,
  Smartphone,
  Sofa,
  Tablet,
  Tv,
  WashingMachine,
} from 'lucide-react';
import { Moto } from '../components/rifas/Moto.jsx';
import { sinTildes } from '../utils/format.js';

/** Dibujo que representa un premio según su nombre. Gana la primera coincidencia. */
const DIBUJOS = [
  [/moto(?!r)|motocicleta/, Moto],
  [/bici/, Bike],
  [/tablet/, Tablet],
  [/laptop|computador|portatil|notebook/, Laptop],
  [/celular|telefono|smartphone/, Smartphone],
  [/\btv\b|televisor|smart tv/, Tv],
  [/consola|gamer|nintendo|play/, Gamepad2],
  [/cafe/, Coffee],
  [/canasta|viveres|alimento/, ShoppingBasket],
  [/heladera|refriger/, Refrigerator],
  [/lavadora/, WashingMachine],
  [/mueble|sofa|hogar/, Sofa],
];

export function dibujoPremio(nombre) {
  const texto = sinTildes(nombre);
  return DIBUJOS.find(([patron]) => patron.test(texto))?.[1] || Gift;
}
