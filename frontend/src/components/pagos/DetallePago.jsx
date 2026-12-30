import {
  AtSign,
  CalendarDays,
  Check,
  CreditCard,
  Gift,
  Hash,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { formatearBs, formatearFecha, nombrePersona } from '../../utils/format.js';
import { metodoPago } from '../../datos/pagos.js';
import { Datos, Numeros } from '../panel/Datos.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

/** Ficha de un pago, con las acciones si todavía está pendiente. */
export function DetallePago({ pago, onClose, onConfirmar, onRechazar }) {
  const tickets = pago.tickets ?? [];
  return (
    <Modal
      open
      onClose={onClose}
      title={`Pago n.º ${pago.pagoId}`}
      description="Compara la referencia y el monto con el movimiento de la cuenta."
      badge="Comprobante"
      icon={CreditCard}
      maxWidth="max-w-3xl"
      footer={
        pago.estado === 'PENDIENTE' ? (
          <>
            <Button variant="danger" size="sm" onClick={() => onRechazar(pago)}>
              <X /> Rechazar
            </Button>
            <Button size="sm" onClick={() => onConfirmar(pago)}>
              <Check /> Confirmar pago
            </Button>
          </>
        ) : (
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cerrar
          </Button>
        )
      }
    >
      <div className="grid gap-3 md:grid-cols-[1fr_1.8fr]">
        <div className="acento-ambar flex flex-col items-center justify-center gap-2 rounded-2xl bg-(--acento) p-4 text-center text-(--sobre-acento)">
          <span className="text-xs font-bold">Monto</span>
          <strong className="font-titulo text-3xl leading-none font-extrabold tabular-nums">
            {formatearBs(pago.monto)}
          </strong>
          <span className="rounded-full bg-white">
            <Badge estado={pago.estado} />
          </span>
          {tickets.length > 0 && (
            <div className="mt-1 w-full rounded-xl bg-white/85 p-2.5">
              <p className="mb-1.5 text-xs font-bold">
                {tickets.length === 1 ? '1 número' : `${tickets.length} números`}
              </p>
              <Numeros tickets={tickets} className="max-h-20 justify-center overflow-y-auto" />
            </div>
          )}
        </div>
        <Datos
          datos={[
            [User, 'Participante', nombrePersona(pago.usuario)],
            [AtSign, 'Alias', pago.usuario?.alias ?? '—'],
            [Gift, 'Rifa', pago.rifa?.nombre ?? '—'],
            [CreditCard, 'Método', metodoPago(pago.metodo).nombre],
            [Hash, 'Referencia', pago.referencia || 'Sin referencia'],
            [CalendarDays, 'Registrado', formatearFecha(pago.fecha)],
            ...(pago.verificador
              ? [[ShieldCheck, 'Revisado por', `@${pago.verificador.alias}`]]
              : []),
          ]}
        />
      </div>
    </Modal>
  );
}
