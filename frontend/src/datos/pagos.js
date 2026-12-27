import { Banknote, Landmark, QrCode } from 'lucide-react';

/** Formas de pago que se registran con cada comprobante. */
export const METODOS_PAGO = [
  { id: 'TRANSFERENCIA_QR', texto: 'QR', nombre: 'Pago con QR', icon: QrCode },
  { id: 'TRANSFERENCIA_BANCARIA', texto: 'Transferencia', nombre: 'Transferencia bancaria', icon: Landmark },
  { id: 'EFECTIVO', texto: 'Efectivo', nombre: 'Efectivo', icon: Banknote },
];

export function metodoPago(id) {
  const nombre = id || 'Sin método';
  return METODOS_PAGO.find((m) => m.id === id) || { id, texto: nombre, nombre, icon: Banknote };
}
