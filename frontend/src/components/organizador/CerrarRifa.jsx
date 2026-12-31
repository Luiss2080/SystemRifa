import { useState } from 'react';
import { CalendarCheck, CalendarClock, Hourglass, Ticket } from 'lucide-react';
import { extenderRifaApi, finalizarRifaSinVentasApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import {
  aDatetimeLocalLaPaz,
  deDatetimeLocalLaPazAUtcIso,
  formatearFecha,
} from '../../utils/format.js';
import { sumarDias } from '../solicitudes/formulario.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { ConfirmModal, Modal } from '../ui/Modal.jsx';
import { useToast } from '../ui/Toast.jsx';
import { clavesRifa, pasoCierre } from './claves.js';

/** Mueve el cierre a una fecha posterior. */
export function ExtenderRifa({ rifa, onClose }) {
  const [base] = useState(() => (pasoCierre(rifa) ? new Date() : new Date(rifa.fechaFin)));
  const cierre = aDatetimeLocalLaPaz(base);
  const [fecha, setFecha] = useState(() => sumarDias(cierre, 7));
  const [ocupado, ejecutar] = useAccion(clavesRifa(rifa.rifaId));
  const iso = deDatetimeLocalLaPazAUtcIso(fecha);
  const valida = Boolean(iso) && new Date(iso) > base;

  async function extender(e) {
    e.preventDefault();
    const listo = await ejecutar(() => extenderRifaApi(rifa.rifaId, iso), {
      exito: ['Cierre extendido', `La rifa ahora cierra el ${formatearFecha(iso)}.`],
      error: 'No se pudo extender la rifa',
    });
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Extender el cierre"
      description={rifa.nombre}
      datos={[
        [CalendarClock, 'Cierre actual', formatearFecha(rifa.fechaFin)],
        [CalendarCheck, 'Nuevo cierre', valida ? formatearFecha(iso) : 'Elige una fecha'],
        [Ticket, 'Números vendidos', rifa.conteos?.VENDIDO ?? 0],
      ]}
      badge="Fechas"
      icon={CalendarClock}
      maxWidth="max-w-md"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="extender" size="sm" loading={ocupado} disabled={!valida}>
            Extender rifa
          </Button>
        </>
      }
    >
      <form id="extender" onSubmit={extender} className="space-y-3">
        <div className="grid grid-cols-3 gap-2">
          {[3, 7, 14].map((dias) => (
            <button
              key={dias}
              type="button"
              aria-pressed={fecha === sumarDias(cierre, dias)}
              onClick={() => setFecha(sumarDias(cierre, dias))}
              className="rounded-xl border border-tinta/15 py-2 text-sm font-bold transition hover:-translate-y-0.5 hover:border-(--acento) aria-pressed:border-(--acento) aria-pressed:bg-(--acento) aria-pressed:text-(--sobre-acento)"
            >
              +{dias} días
            </button>
          ))}
        </div>
        <Input
          id="extender-fecha"
          label="Nuevo cierre"
          type="datetime-local"
          required
          min={cierre}
          value={fecha}
          error={valida ? undefined : 'Debe ser posterior al cierre actual.'}
          onChange={(e) => setFecha(e.target.value)}
        />
      </form>
    </Modal>
  );
}

/** Cierra una rifa que no vendió ningún número. */
export function FinalizarRifa({ rifa, onClose }) {
  const [motivo, setMotivo] = useState('');
  const [ocupado, ejecutar] = useAccion(clavesRifa(rifa.rifaId));
  const toast = useToast();

  async function finalizar() {
    if (motivo.trim().length < 3) {
      toast.warning('Falta el motivo', 'Escribe al menos 3 letras.');
      return;
    }
    const listo = await ejecutar(() => finalizarRifaSinVentasApi(rifa.rifaId, motivo.trim()), {
      exito: ['Rifa finalizada', 'Se cerró sin sorteo.'],
      error: 'No se pudo finalizar la rifa',
    });
    if (listo) onClose();
  }

  return (
    <ConfirmModal
      open
      onClose={onClose}
      onConfirm={finalizar}
      loading={ocupado}
      title="¿Cerrar la rifa sin sorteo?"
      message="No se vendió ningún número. La rifa se cierra para siempre y las reservas se liberan."
      confirmText="Cerrar sin sorteo"
      datos={[
        [Ticket, 'Rifa', rifa.nombre],
        [Hourglass, 'Reservas por liberar', rifa.conteos?.RESERVADO ?? 0],
        [CalendarClock, 'Cierre', formatearFecha(rifa.fechaFin)],
      ]}
    >
      <div className="mt-3">
        <Input
          id="finalizar-motivo"
          label="Motivo"
          required
          maxLength={500}
          placeholder="Ej. No hubo ventas hasta el cierre"
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
        />
      </div>
    </ConfirmModal>
  );
}
