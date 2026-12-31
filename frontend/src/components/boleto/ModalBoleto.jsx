import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock, Download, Hash, Printer, ScanSearch, TicketCheck, Wallet } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getDetalleRifa } from '../../features/rifas/publicApi.js';
import { imprimirAfiche } from '../../utils/afiche.js';
import { descargar } from '../../utils/calendario.js';
import { dibujarBoleto } from '../../utils/dibujoBoleto.js';
import { enlaceBoleto } from '../../utils/enlaceBoleto.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';
import { BotonCalendario } from '../calendario/BotonCalendario.jsx';
import { SITUACIONES } from '../cuenta/situaciones.js';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { useToast } from '../ui/Toast.jsx';

/** Boleto digital de cada número: se inclina con el cursor, se descarga, se imprime y se agenda. */
export function ModalBoleto({ grupo, onClose }) {
  const { rifa, numeros, situacion } = grupo;
  const [numero, setNumero] = useState(numeros[0]);
  const { usuario } = useAuth();
  const toast = useToast();
  const lienzo = useRef(null);
  const icono = useRef(null);
  const { data, isPending } = useQuery({
    queryKey: ['rifa-detalle', String(rifa.rifaId)],
    queryFn: () => getDetalleRifa(rifa.rifaId),
  });
  const premio = data?.rifa.premios?.[0]?.nombre ?? rifa.nombre;
  const causa = data?.rifa.causa?.nombre;
  const Dibujo = dibujoPremio(premio);
  const abierta = rifa.estado !== 'FINALIZADA' && new Date(rifa.fechaFin) > new Date();
  const alias = usuario?.alias;

  useEffect(() => {
    if (isPending) return;
    dibujarBoleto(
      lienzo.current,
      {
        numero,
        premio,
        causa,
        alias,
        situacion,
        rifa: rifa.nombre,
        precio: formatearBs(rifa.precioTicket),
        fecha: formatearFecha(rifa.fechaFin),
        enlace: enlaceBoleto(rifa.rifaId, numero),
      },
      icono.current.querySelector('svg')
    ).catch(() => toast.error('No se pudo dibujar el boleto', 'Cierra la ventana y prueba otra vez.'));
  }, [isPending, numero, premio, causa, alias, situacion, rifa, toast]);

  const bajar = () =>
    lienzo.current.toBlob((imagen) => descargar(imagen, `boleto-${rifa.rifaId}-${numero}.png`));

  return (
    <Modal
      open
      onClose={onClose}
      title={rifa.nombre}
      badge="Boleto digital"
      description={SITUACIONES[situacion].texto}
      icon={TicketCheck}
      tone="verde"
      datos={[
        [Hash, 'Número', numero],
        [Wallet, 'Precio', formatearBs(rifa.precioTicket)],
        [CalendarClock, 'Cierre', formatearFecha(rifa.fechaFin)],
      ]}
      maxWidth="max-w-3xl"
      footer={
        <>
          {abierta && (
            <BotonCalendario rifas={[rifa]} size="sm" variant="secondary">
              Agendar
            </BotonCalendario>
          )}
          <Button size="sm" variant="secondary" to={`/verificar?rifa=${rifa.rifaId}&numero=${numero}`}>
            <ScanSearch /> Verificar
          </Button>
          <Button size="sm" variant="secondary" onClick={() => imprimirAfiche(lienzo.current)} disabled={isPending}>
            <Printer /> Imprimir
          </Button>
          <Button size="sm" onClick={bajar} disabled={isPending}>
            <Download /> Descargar
          </Button>
        </>
      }
    >
      {numeros.length > 1 && (
        <div role="group" aria-label="Número del boleto" className="mb-4 flex flex-wrap justify-center gap-2">
          {numeros.map((n) => (
            <button
              key={n}
              type="button"
              aria-pressed={n === numero}
              onClick={() => setNumero(n)}
              className="h-10 min-w-10 rounded-xl bg-verde/20 px-2.5 font-titulo font-extrabold tabular-nums transition hover:-translate-y-0.5 hover:bg-verde/40 aria-pressed:scale-110 aria-pressed:bg-ambar aria-pressed:shadow-lg"
            >
              {n}
            </button>
          ))}
        </div>
      )}
      <div className="py-2 sm:px-4">
        <div className="inclina foco brillo relative overflow-hidden rounded-3xl drop-shadow-2xl">
          <canvas
            key={numero}
            ref={lienzo}
            role="img"
            aria-label={`Boleto ${numero} de ${rifa.nombre}`}
            className="block aspect-[1200/560] w-full animate-abrir"
          />
        </div>
      </div>
      <p className="mt-2 text-center text-xs text-tinta/70">
        El código lleva a la verificación pública, que muestra el estado real del número y nunca tu nombre.
      </p>
      <span ref={icono} className="hidden">
        <Dibujo strokeWidth={1.4} />
      </span>
    </Modal>
  );
}
