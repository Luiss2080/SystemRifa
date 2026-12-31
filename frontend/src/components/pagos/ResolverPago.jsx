import { useState } from 'react';
import { Gift, Hash, UserRound, Wallet, X } from 'lucide-react';
import { verificarPagoAdminApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearBs, nombrePersona } from '../../utils/format.js';
import { Numeros } from '../panel/Datos.jsx';
import { Button } from '../ui/Button.jsx';
import { Textarea } from '../ui/Input.jsx';
import { ConfirmModal, Modal } from '../ui/Modal.jsx';

const CLAVES = [['admin-pagos'], ['contador', 'pagos'], ['reporte-resumen'], ['reporte-causas']];
const MOTIVOS = [
  'No encontramos el depósito con esa referencia.',
  'El monto no coincide con los números reservados.',
  'La referencia ya se usó en otro pago.',
];

/** Lo que se ve del pago en el panel de color. */
const datosPago = (pago) => [
  [Wallet, 'Monto', formatearBs(pago.monto)],
  [UserRound, 'Participante', nombrePersona(pago.usuario)],
  [Gift, 'Rifa', pago.rifa?.nombre],
  [Hash, 'Referencia', pago.referencia || 'Sin referencia'],
];

function NumerosPago({ pago }) {
  return (
    <div className="rounded-2xl bg-(--acento)/10 p-3 text-center">
      <p className="mb-1.5 text-xs font-bold text-tinta/70">Números de este pago</p>
      <Numeros tickets={pago.tickets} maximo={12} className="justify-center" />
    </div>
  );
}

export function ConfirmarPago({ pago, onClose }) {
  const [ocupado, ejecutar] = useAccion(CLAVES);

  async function confirmar() {
    const listo = await ejecutar(() => verificarPagoAdminApi(pago.pagoId, { aprobado: true }), {
      exito: ['Pago confirmado', 'Los números quedaron vendidos y ya participan.'],
      error: 'No se pudo confirmar el pago',
    });
    if (listo) onClose();
  }

  return (
    <ConfirmModal
      open
      onClose={onClose}
      onConfirm={confirmar}
      loading={ocupado}
      variant="primary"
      datos={datosPago(pago)}
      title={`¿Confirmar el pago n.º ${pago.pagoId}?`}
      message="Los números quedarán vendidos y la persona recibirá un aviso."
      confirmText="Confirmar pago"
    >
      <div className="mt-3">
        <NumerosPago pago={pago} />
      </div>
    </ConfirmModal>
  );
}

export function RechazarPago({ pago, onClose }) {
  const [motivo, setMotivo] = useState('');
  const [ocupado, ejecutar] = useAccion(CLAVES);

  async function rechazar(e) {
    e.preventDefault();
    const listo = await ejecutar(
      () => verificarPagoAdminApi(pago.pagoId, { aprobado: false, motivo: motivo.trim() }),
      {
        exito: ['Pago rechazado', 'Los números volvieron a quedar libres.'],
        error: 'No se pudo rechazar el pago',
      }
    );
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Rechazar el pago n.º ${pago.pagoId}`}
      description="Los números se liberan y la persona recibe el motivo."
      badge="Rechazo"
      datos={datosPago(pago)}
      icon={X}
      tone="danger"
      maxWidth="max-w-xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="rechazar-pago"
            variant="danger"
            size="sm"
            loading={ocupado}
            disabled={!motivo.trim()}
          >
            Rechazar pago
          </Button>
        </>
      }
    >
      <form id="rechazar-pago" onSubmit={rechazar} className="space-y-3">
        <NumerosPago pago={pago} />
        <div className="flex flex-wrap gap-1.5">
          {MOTIVOS.map((texto) => (
            <button
              key={texto}
              type="button"
              onClick={() => setMotivo(texto)}
              aria-pressed={motivo === texto}
              className="rounded-full border border-tinta/15 px-3 py-1.5 text-left text-xs font-semibold transition hover:border-rose-500 aria-pressed:border-rose-600 aria-pressed:bg-rose-50 aria-pressed:text-rose-700"
            >
              {texto}
            </button>
          ))}
        </div>
        <Textarea
          id="motivo-rechazo"
          label="Motivo del rechazo"
          required
          maxLength={500}
          placeholder="Explica qué debe corregir"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
        />
      </form>
    </Modal>
  );
}
