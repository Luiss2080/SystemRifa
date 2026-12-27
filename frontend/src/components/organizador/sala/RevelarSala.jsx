import { ExternalLink, PartyPopper, RotateCcw, SkipForward } from 'lucide-react';
import { dibujoPremio } from '../../../datos/premios.js';
import { Bolillo } from '../../ui/Adornos.jsx';
import { Button } from '../../ui/Button.jsx';
import { Confeti } from '../../ui/Confeti.jsx';
import { COLORES_BOLILLO } from '../claves.js';
import { EsferaSorteo } from '../EsferaSorteo.jsx';

/** Esfera girando mientras se prepara el número de un premio. */
export function MezclaSala({ premio, orden, total, numeros }) {
  const Dibujo = dibujoPremio(premio);
  return (
    <div className="flex flex-col items-center gap-12 text-center sm:gap-20" aria-live="polite">
      <div className="animate-aparecer">
        <p className="text-lg font-bold text-ambar">
          Premio {orden} de {total}
        </p>
        <h2 className="mt-1 flex items-center justify-center gap-4 font-titulo text-3xl font-extrabold text-balance uppercase sm:text-5xl">
          <Dibujo className="size-10 shrink-0 sm:size-14" strokeWidth={1.6} aria-hidden="true" />
          {premio}
        </h2>
      </div>
      <div className="scale-125 sm:scale-[1.7]">
        <EsferaSorteo numeros={numeros} />
      </div>
      <p className="animate-latido text-lg font-bold">Mezclando los números…</p>
    </div>
  );
}

/** Número ganador de un premio, a toda pantalla. */
export function GanadorSala({ ganador, orden, total, onSeguir }) {
  const Dibujo = dibujoPremio(ganador.premio);
  return (
    <>
      <Confeti />
      <div className="flex flex-col items-center gap-6 text-center" aria-live="assertive">
        <p className="inline-flex animate-aparecer items-center gap-3 rounded-full bg-white px-5 py-2 font-extrabold text-tinta sm:text-xl">
          <Dibujo className="size-6 text-petroleo" aria-hidden="true" /> {ganador.premio}
        </p>
        <Bolillo
          numero={ganador.numeroTicket}
          color={COLORES_BOLILLO[(orden - 1) % 3]}
          className="size-52 animate-brotar text-7xl sm:size-72 sm:text-8xl"
        />
        <h2 className="animate-abrir font-titulo text-4xl leading-tight font-extrabold uppercase sm:text-6xl">
          ¡Ganó el <span className="text-ambar">{ganador.numeroTicket}</span>!
        </h2>
        <p className="h-8 text-xl font-bold text-white/85 sm:text-2xl">
          {ganador.alias && `@${ganador.alias}`}
        </p>
        <Button variant="amber" size="lg" onClick={onSeguir} autoFocus>
          <SkipForward /> {orden < total ? 'Siguiente premio' : 'Ver todos los ganadores'}
        </Button>
      </div>
    </>
  );
}

/** Todos los números ganadores juntos. */
export function FinalSala({ rifa, ganadores, esRepeticion, onRepetir }) {
  return (
    <>
      <Confeti />
      <div className="w-full max-w-5xl text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-ambar px-4 py-1.5 text-sm font-extrabold text-tinta">
          <PartyPopper className="size-4" />
          {esRepeticion ? 'Repetición con el resultado guardado' : 'Resultado del sorteo'}
        </p>
        <h2 className="mt-4 font-titulo text-3xl font-extrabold text-balance uppercase sm:text-5xl">
          {rifa.nombre}
        </h2>
        <ul className="escalonado mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(100%,19rem),1fr))] gap-4">
          {ganadores.map(({ premioId, premio, numeroTicket, alias }, i) => {
            const Dibujo = dibujoPremio(premio);
            return (
              <li
                key={premioId}
                className="flex items-center gap-4 rounded-3xl bg-white p-4 text-left text-tinta shadow-2xl"
              >
                <Bolillo numero={numeroTicket} color={COLORES_BOLILLO[i % 3]} className="size-20 text-2xl" />
                <span className="min-w-0 flex-1">
                  <strong className="block font-titulo text-xl leading-tight font-extrabold">
                    {premio}
                  </strong>
                  {alias && <span className="font-semibold text-tinta/70">@{alias}</span>}
                </span>
                <Dibujo className="size-9 text-petroleo" strokeWidth={1.5} aria-hidden="true" />
              </li>
            );
          })}
        </ul>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="vidrio" size="lg" onClick={onRepetir}>
            <RotateCcw /> Repetir la animación
          </Button>
          <Button variant="amber" size="lg" to={`/rifas/${rifa.rifaId}/resultado`}>
            <ExternalLink /> Resultado público
          </Button>
        </div>
      </div>
    </>
  );
}
