import { useEffect, useState } from 'react';
import { CalendarClock, PartyPopper, Ticket, Trophy } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { realizarSorteoApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearFecha } from '../../utils/format.js';
import { Bolillo, Chispas } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { clavesRifa, COLORES_BOLILLO, seAdelanta } from './claves.js';
import { EsferaSorteo } from './EsferaSorteo.jsx';

const MEZCLA_MS = 2600;
const ENTRE_PREMIOS_MS = 1300;

/** Confirma, sortea en el servidor y muestra los números ganadores uno por uno. */
export function SorteoModal({ rifa, vendidos, onClose }) {
  const [observacion, setObservacion] = useState('');
  const [ganadores, setGanadores] = useState(null);
  const [visibles, setVisibles] = useState(0);
  const [ocupado, ejecutar] = useAccion(clavesRifa(rifa.rifaId));

  // Se fija al abrir: la rifa cambia de estado mientras se muestran los ganadores.
  const [adelantado] = useState(() => seAdelanta(rifa));
  const cantidad = rifa.conteos.VENDIDO;
  const terminado = Boolean(ganadores) && visibles >= ganadores.length;
  const enCurso = ocupado || (Boolean(ganadores) && !terminado);

  useEffect(() => {
    if (!ganadores || terminado) return undefined;
    const espera = setTimeout(
      () => setVisibles((n) => n + 1),
      visibles ? ENTRE_PREMIOS_MS : MEZCLA_MS
    );
    return () => clearTimeout(espera);
  }, [ganadores, terminado, visibles]);

  async function sortear() {
    const respuesta = await ejecutar(
      () =>
        realizarSorteoApi(rifa.rifaId, {
          forzar: adelantado,
          observacion: observacion.trim() || null,
        }),
      { error: 'No se pudo realizar el sorteo' }
    );
    if (respuesta) setGanadores(respuesta.ganadores);
  }

  const botonesConfirmar = (
    <>
      <Button variant="secondary" size="sm" onClick={onClose}>
        Cancelar
      </Button>
      <Button
        variant="amber"
        size="sm"
        onClick={sortear}
        disabled={adelantado && !observacion.trim()}
      >
        <Trophy /> Sortear ahora
      </Button>
    </>
  );
  const botonesFinal = (
    <>
      <Button variant="secondary" size="sm" onClick={onClose}>
        Volver a la gestión
      </Button>
      <Button to={`/rifas/${rifa.rifaId}/resultado`} size="sm">
        Ver el resultado público
      </Button>
    </>
  );

  return (
    <Modal
      open
      onClose={enCurso ? undefined : onClose}
      title={terminado ? '¡Ya hay resultado!' : 'Sorteo de la rifa'}
      description={rifa.nombre}
      badge="Sorteo"
      icon={terminado ? PartyPopper : Trophy}
      tone="amber"
      datos={[
        [Ticket, 'Números pagados', cantidad],
        [Trophy, 'Premios en juego', rifa.premios?.length ?? '—'],
        [CalendarClock, 'Cierre', formatearFecha(rifa.fechaFin)],
      ]}
      maxWidth="max-w-xl"
      closeOnBackdrop={!enCurso}
      footer={enCurso ? null : terminado ? botonesFinal : botonesConfirmar}
    >
      {!enCurso && !terminado && (
        <div className="space-y-4">
          <p className="rounded-2xl bg-ambar/20 p-3 text-sm">
            El sorteo cierra la rifa y <strong>no se puede repetir</strong>.
          </p>
          <Textarea
            id="sorteo-observacion"
            label={adelantado ? 'Por qué se adelanta' : 'Observación (opcional)'}
            required={adelantado}
            maxLength={2000}
            helperText="Se publica junto al resultado."
            value={observacion}
            onChange={(e) => setObservacion(e.target.value)}
          />
        </div>
      )}
      {(enCurso || terminado) && (
        <div className="noche relative isolate overflow-hidden rounded-3xl p-5" aria-live="polite">
          <Chispas />
          {!terminado && <EsferaSorteo numeros={vendidos} />}
          {visibles === 0 && (
            <p className="mt-3 text-center text-sm font-bold">Mezclando los números pagados…</p>
          )}
          <ul className={`space-y-2 ${terminado ? '' : 'mt-4'}`}>
            {ganadores?.slice(0, visibles).map((ganador, i) => {
              const Dibujo = dibujoPremio(ganador.premio);
              return (
                <li
                  key={ganador.premioId}
                  className="flex animate-abrir items-center gap-4 rounded-2xl bg-white p-3 text-tinta shadow-xl"
                >
                  <Bolillo
                    numero={ganador.numeroTicket}
                    color={COLORES_BOLILLO[i % 3]}
                    className="size-16 animate-brotar text-xl"
                  />
                  <span className="min-w-0 flex-1">
                    <strong className="block font-titulo text-lg leading-tight font-extrabold">
                      Ganó el número {ganador.numeroTicket}
                    </strong>
                    <span className="block text-sm font-semibold text-tinta/75">
                      {ganador.premio}
                    </span>
                  </span>
                  <Dibujo className="size-9 text-petroleo" strokeWidth={1.5} aria-hidden="true" />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Modal>
  );
}
