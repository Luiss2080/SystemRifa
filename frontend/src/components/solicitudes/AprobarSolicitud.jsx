import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { BadgeCheck, Banknote, Check, Ticket, Trophy, UserRound } from 'lucide-react';
import { aprobarSolicitudApi } from '../../features/panel/panelApi.js';
import { getCausasPublicas } from '../../features/rifas/publicApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearBs, nombrePersona } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Select } from '../ui/Select.jsx';
import { CamposCampana, CamposFechas, CamposNumeros } from './CamposRifa.jsx';
import { aCuerpo, recaudacionMaxima, revisar, valoresIniciales } from './formulario.js';

const CLAVES = [
  ['admin-solicitudes'],
  ['mis-rifas'],
  ['contador', 'solicitudes'],
  ['reporte-resumen'],
];

/** Ajustes finales antes de crear la rifa con todos sus números. */
export function AprobarSolicitud({ solicitud, onClose }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => valoresIniciales(solicitud));
  const [observacion, setObservacion] = useState('');
  const [ocupado, ejecutar] = useAccion(CLAVES);
  const { data } = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });
  const errores = revisar(form);
  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const grupo = { form, errores, cambiar };

  async function aprobar(e) {
    e.preventDefault();
    const respuesta = await ejecutar(
      () =>
        aprobarSolicitudApi(solicitud.rifaSolicitadaId, {
          ...aCuerpo(form),
          observacion: observacion.trim() || null,
        }),
      {
        exito: ['Rifa creada', 'Falta cargar sus premios para que se publique.'],
        error: 'No se pudo aprobar la solicitud',
      }
    );
    if (!respuesta) return;
    onClose();
    if (respuesta.rifa?.rifaId) navigate(`/organizador/rifas/${respuesta.rifa.rifaId}`);
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Aprobar y crear la rifa"
      description="Revisa los datos finales: se generan todos los números."
      badge={`Solicitud n.º ${solicitud.rifaSolicitadaId}`}
      icon={BadgeCheck}
      tone="verde"
      datos={[
        [UserRound, 'Solicita', nombrePersona(solicitud.usuario)],
        [Ticket, 'Números', form.cantidadTickets || '—'],
        [Banknote, 'Cada número', formatearBs(form.precioTicket || 0)],
        [Trophy, 'Si se vende todo', formatearBs(recaudacionMaxima(form))],
      ]}
      maxWidth="max-w-4xl"
      closeOnBackdrop={false}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            type="submit"
            form="aprobar-solicitud"
            size="sm"
            loading={ocupado}
            disabled={Object.keys(errores).length > 0}
          >
            <Check /> Aprobar y crear
          </Button>
        </>
      }
    >
      <form
        id="aprobar-solicitud"
        onSubmit={aprobar}
        noValidate
        className="acento-verde grid gap-4 lg:grid-cols-2"
      >
        <div className="space-y-4">
          <CamposCampana {...grupo} />
          <Select
            id="aprobar-causa"
            label="Causa"
            placeholder="Sin causa asignada"
            options={(data?.items ?? []).map((c) => ({
              value: String(c.causaId),
              label: c.nombre,
            }))}
            value={form.causaId}
            onValueChange={(id) => cambiar('causaId', id)}
          />
          <Textarea
            id="aprobar-observacion"
            label="Nota (opcional)"
            rows={2}
            maxLength={2000}
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
          />
        </div>
        <div className="space-y-4">
          <CamposNumeros {...grupo} />
          <CamposFechas {...grupo} />
        </div>
      </form>
    </Modal>
  );
}
