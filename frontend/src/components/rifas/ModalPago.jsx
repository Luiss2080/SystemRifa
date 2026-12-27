import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, Receipt, Send, Undo2 } from 'lucide-react';
import { enlaceWhatsApp } from '../../datos/contacto.js';
import { METODOS_PAGO, metodoPago } from '../../datos/pagos.js';
import { liberarReservasRifa, registrarPago } from '../../features/rifas/publicApi.js';
import { extraerErrorApi } from '../../utils/apiError.js';
import { formatearBs } from '../../utils/format.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Button } from '../ui/Button.jsx';
import { Fichas } from '../ui/Fichas.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { useToast } from '../ui/Toast.jsx';
import { TiempoReserva } from './CuentaRegresiva.jsx';

/**
 * Pago de una reserva. `reserva` es
 * `{ rifaId, nombre, numeros, ticketIds, montoTotal, reservadoHasta }`.
 */
export function ModalPago({ reserva, onClose }) {
  return reserva ? <Formulario reserva={reserva} onClose={onClose} /> : null;
}

function Formulario({ reserva, onClose }) {
  const { rifaId, nombre, numeros, ticketIds, montoTotal, reservadoHasta } = reserva;
  const navigate = useNavigate();
  const cliente = useQueryClient();
  const toast = useToast();
  const [metodo, setMetodo] = useState(METODOS_PAGO[0].id);
  const [referencia, setReferencia] = useState('');
  const { nombre: nombreMetodo } = metodoPago(metodo);
  const total = formatearBs(montoTotal);

  function refrescar() {
    for (const clave of ['mis-tickets', 'mis-pagos', 'rifa-tickets', 'rifa-detalle']) {
      cliente.invalidateQueries({ queryKey: [clave] });
    }
  }

  const pagar = useMutation({
    mutationFn: () =>
      registrarPago({ rifaId, ticketIds, metodo, referencia: referencia.trim() || null }),
    onSuccess: () => {
      refrescar();
      toast.success('Pago registrado', 'Te avisaremos cuando administración lo verifique.');
      onClose();
      navigate('/mis-pagos');
    },
    onError: (err) => toast.error('No se registró el pago', extraerErrorApi(err).message),
  });

  const liberar = useMutation({
    mutationFn: () => liberarReservasRifa(rifaId, numeros),
    onSuccess: () => {
      refrescar();
      toast.info('Reserva liberada', 'Tus números volvieron a quedar libres.');
      onClose();
    },
    onError: (err) => toast.error('No se pudo liberar', extraerErrorApi(err).message),
  });

  const ocupado = pagar.isPending || liberar.isPending;
  const pasos = [
    'Pide los datos de cobro por WhatsApp.',
    `Paga exactamente ${total}.`,
    'Anota abajo la referencia y registra tu pago.',
  ];

  return (
    <Modal
      open
      onClose={onClose}
      badge="Números reservados"
      title="Completa tu pago"
      description={nombre}
      icon={CreditCard}
      tone="verde"
      maxWidth="max-w-3xl"
      closeOnBackdrop={!ocupado}
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            className="mr-auto"
            loading={liberar.isPending}
            disabled={ocupado}
            onClick={() => liberar.mutate()}
          >
            <Undo2 /> Liberar reserva
          </Button>
          <Button variant="ghost" size="sm" disabled={ocupado} onClick={onClose}>
            Pagar después
          </Button>
          <Button type="submit" form="form-pago" size="sm" className="acento-verde" loading={pagar.isPending} disabled={ocupado}>
            <Send /> Registrar pago
          </Button>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl border border-ambar/50 bg-ambar/12 p-3.5">
            <TiempoReserva hasta={reservadoHasta} />
          </div>
          <div className="flex flex-1 flex-col rounded-2xl bg-verde/12 p-3.5">
            <p className="text-xs font-bold text-tinta/70">Tus números</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {numeros.map((n) => (
                <li
                  key={n}
                  className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-white px-2 font-titulo font-extrabold tabular-nums shadow-sm"
                >
                  {n}
                </li>
              ))}
            </ul>
            <p className="mt-auto flex items-end justify-between pt-4">
              <span className="text-sm font-bold">Total a pagar</span>
              <strong className="font-titulo text-2xl leading-none font-extrabold">{total}</strong>
            </p>
          </div>
        </div>

        <form
          id="form-pago"
          onSubmit={(e) => {
            e.preventDefault();
            pagar.mutate();
          }}
          className="acento-verde flex flex-col gap-3"
        >
          <Fichas
            etiqueta="Método de pago"
            fichas={METODOS_PAGO.map(({ id, texto }) => ({ id, texto }))}
            activa={metodo}
            onChange={setMetodo}
            className="shadow-none"
          />
          <ol className="space-y-2 text-sm">
            {pasos.map((paso, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-verde text-xs font-extrabold">
                  {i + 1}
                </span>
                {paso}
              </li>
            ))}
          </ol>
          <Button
            variant="secondary"
            size="sm"
            target="_blank"
            rel="noreferrer"
            href={enlaceWhatsApp(
              `Hola, reservé los números ${numeros.join(', ')} de «${nombre}» por ${total}. ¿Me envías los datos para pagar (${nombreMetodo})?`
            )}
          >
            <LogoWhatsApp /> Pedir los datos de cobro
          </Button>
          <Input
            label="Referencia del comprobante"
            name="referencia"
            icon={Receipt}
            maxLength={80}
            required={metodo !== 'EFECTIVO'}
            placeholder="Número de transacción"
            value={referencia}
            onChange={(e) => setReferencia(e.target.value)}
          />
        </form>
      </div>
    </Modal>
  );
}
