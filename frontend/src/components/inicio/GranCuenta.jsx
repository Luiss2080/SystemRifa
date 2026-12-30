import { ArrowRight, HeartHandshake, Timer } from 'lucide-react';
import { temaCausa } from '../../datos/causas.js';
import { fotoCausa } from '../../datos/fotos.js';
import { dibujoPremio } from '../../datos/premios.js';
import { useFalta } from '../../hooks/useFalta.js';
import { formatearBs } from '../../utils/format.js';
import { BotonCalendario } from '../calendario/BotonCalendario.jsx';
import { Button } from '../ui/Button.jsx';
import { Etiqueta } from '../ui/Etiqueta.jsx';

/** Mitad foto, mitad reloj: la rifa que cierra antes, con cifras gigantes que giran. */
export function GranCuenta({ rifa }) {
  const premio = rifa.premios?.[0];
  const Dibujo = dibujoPremio(premio?.nombre);

  return (
    <section className="acento-petroleo relative isolate grid overflow-hidden bg-ambar text-tinta lg:grid-cols-[1fr_1.35fr]">
      <div className="relative min-h-60 overflow-hidden [clip-path:polygon(0_0,100%_0,100%_88%,0_100%)] lg:[clip-path:polygon(0_0,100%_0,84%_100%,0_100%)]">
        <span className="paralaje absolute inset-0" aria-hidden="true">
          <img
            src={fotoCausa(temaCausa(rifa.causa ?? {}).id)}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        </span>
        <span className="absolute inset-0 bg-linear-to-t from-tinta/85 to-tinta/10" aria-hidden="true" />
        <span className="revelar entra-zoom absolute top-1/2 left-[42%] flex size-32 -translate-1/2 items-center justify-center rounded-full bg-white text-petroleo shadow-2xl lg:size-44">
          <Dibujo className="size-20 animate-flotar lg:size-28" strokeWidth={1.3} aria-hidden="true" />
        </span>
        {rifa.causa && (
          <p className="absolute bottom-9 left-4 flex max-w-[75%] items-center gap-2 font-bold text-white lg:bottom-6 lg:left-8">
            <HeartHandshake className="size-5 shrink-0 text-ambar" aria-hidden="true" /> {rifa.causa.nombre}
          </p>
        )}
      </div>

      <div className="revelar entra-derecha flex flex-col items-start justify-center gap-4 px-4 py-8 max-lg:items-center max-lg:text-center lg:py-12 lg:pr-8 lg:pl-6">
        <Etiqueta icon={Timer}>La próxima en cerrar</Etiqueta>
        <h2 className="font-titulo text-3xl leading-tight font-extrabold tracking-tight text-balance uppercase sm:text-4xl lg:text-5xl">
          {premio?.nombre ?? rifa.nombre}
        </h2>
        <Reloj hasta={rifa.fechaFin} />
        <div className="flex flex-wrap gap-3 max-lg:justify-center">
          <Button to={`/rifas/${rifa.rifaId}`} size="lg">
            Elegir por {formatearBs(rifa.precioTicket)} <ArrowRight />
          </Button>
          <BotonCalendario rifas={[rifa]} size="lg" variant="claro">
            Agendar el cierre
          </BotonCalendario>
        </div>
      </div>
    </section>
  );
}

function Reloj({ hasta }) {
  const segundos = Math.floor(useFalta(hasta) / 1000);
  const partes = [
    ['días', Math.floor(segundos / 86_400)],
    ['horas', Math.floor(segundos / 3600) % 24],
    ['minutos', Math.floor(segundos / 60) % 60],
    ['segundos', segundos % 60],
  ];
  return (
    <div role="timer" className="grid w-full max-w-2xl grid-cols-4 gap-2 perspective-midrange sm:gap-3">
      {partes.map(([nombre, valor]) => (
        <span key={nombre} className="text-center">
          <span className="relative block overflow-hidden rounded-2xl bg-tinta py-3 text-white shadow-xl shadow-tinta/25 sm:py-5">
            <strong
              key={valor}
              className="block animate-voltear font-titulo text-4xl leading-none font-extrabold tabular-nums sm:text-6xl lg:text-7xl"
            >
              {String(valor).padStart(2, '0')}
            </strong>
            <span className="absolute inset-x-0 top-1/2 h-0.5 bg-ambar/40" aria-hidden="true" />
          </span>
          <span className="mt-1.5 block text-xs font-extrabold sm:text-sm">{nombre}</span>
        </span>
      ))}
    </div>
  );
}
