import { useState } from 'react';
import { History, Play, Ticket, Trophy } from 'lucide-react';
import { useFalta } from '../../../hooks/useFalta.js';
import { formatearFecha } from '../../../utils/format.js';
import { CuentaRegresiva } from '../../rifas/CuentaRegresiva.jsx';
import { Button } from '../../ui/Button.jsx';
import { Textarea } from '../../ui/Input.jsx';
import { ConfirmModal } from '../../ui/Modal.jsx';
import { seAdelanta } from '../claves.js';
import { EsferaSorteo } from '../EsferaSorteo.jsx';

function motivoEspera(rifa, adelantado, puedeAdelantar) {
  if (rifa.premios.length === 0) return 'Falta cargar al menos un premio.';
  if (rifa.conteos.VENDIDO === 0) return 'Falta vender al menos un número.';
  if (adelantado && !puedeAdelantar) return 'El sorteo se habilita cuando llegue el cierre.';
  return '';
}

/** Antes de sortear: cuenta regresiva, participantes y el botón que inicia todo. */
export function PreviaSala({ rifa, numeros, sorteo, ocupado, puedeAdelantar, onSortear, onRepetir }) {
  const [confirmando, setConfirmando] = useState(false);
  const [observacion, setObservacion] = useState('');
  const falta = useFalta(rifa.fechaFin);
  const adelantado = seAdelanta(rifa);
  const espera = sorteo ? '' : motivoEspera(rifa, adelantado, puedeAdelantar);
  const { length: cantidad } = numeros;

  return (
    <div className="grid w-full max-w-6xl items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
      <div className="escalonado space-y-6 max-lg:text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-ambar px-4 py-1.5 text-sm font-extrabold text-tinta">
          {sorteo ? <History className="size-4" /> : <Trophy className="size-4" />}
          {sorteo ? 'Repetición del sorteo' : 'Sorteo en vivo'}
        </p>
        <h1 className="font-titulo text-4xl leading-[1.05] font-extrabold tracking-tight text-balance uppercase sm:text-6xl">
          {rifa.nombre}
        </h1>
        <p className="text-lg text-white/85 sm:text-xl">
          {sorteo
            ? `Este sorteo ya se realizó el ${formatearFecha(sorteo.fecha)}. La animación usa el resultado guardado: no se sortea otra vez.`
            : `Participan ${cantidad} ${cantidad === 1 ? 'número pagado' : 'números pagados'}. Cada premio se lleva un número elegido al azar por el servidor.`}
        </p>
        {!sorteo && falta > 0 && (
          <div className="max-w-md space-y-2 max-lg:mx-auto">
            <p className="text-sm font-bold text-ambar">Tiempo para el cierre</p>
            <CuentaRegresiva hasta={rifa.fechaFin} />
          </div>
        )}
        <div className="flex flex-wrap items-center gap-4 max-lg:justify-center">
          <Button
            variant="amber"
            size="lg"
            className="h-14 px-9 text-lg"
            disabled={Boolean(espera)}
            loading={ocupado}
            onClick={sorteo ? onRepetir : () => setConfirmando(true)}
          >
            <Play /> {sorteo ? 'Ver la repetición' : adelantado ? 'Adelantar el sorteo' : 'Iniciar el sorteo'}
          </Button>
          {espera && <p className="text-sm font-bold text-ambar">{espera}</p>}
        </div>
      </div>
      <div className="mx-auto py-14 max-sm:py-2">
        <div className="scale-110 sm:scale-150">
          <EsferaSorteo numeros={numeros} />
        </div>
      </div>
      <ConfirmModal
        open={confirmando}
        onClose={() => setConfirmando(false)}
        onConfirm={async () => {
          await onSortear({ forzar: adelantado, observacion: observacion.trim() || null });
          setConfirmando(false);
        }}
        title="¿Iniciar el sorteo ahora?"
        badge="Sorteo en vivo"
        variant="primary"
        confirmText="Sortear ahora"
        datos={[[Ticket, 'Números pagados', cantidad]]}
        loading={ocupado}
        disabled={adelantado && !observacion.trim()}
        message={
          <>
            Se cierra la rifa y se eligen los ganadores entre {cantidad}{' '}
            {cantidad === 1 ? 'número pagado' : 'números pagados'}.{' '}
            <strong>No se puede repetir.</strong>
          </>
        }
      >
        <div className="mt-4">
          <Textarea
            id="sala-observacion"
            label={adelantado ? 'Por qué se adelanta' : 'Observación (opcional)'}
            required={adelantado}
            maxLength={2000}
            helperText="Se publica junto al resultado."
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
          />
        </div>
      </ConfirmModal>
    </div>
  );
}
