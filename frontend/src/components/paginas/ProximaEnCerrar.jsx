import { ArrowRight, HeartHandshake, Timer } from 'lucide-react';
import { fotoCausa } from '../../datos/fotos.js';
import { temaCausa } from '../../datos/causas.js';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Etiqueta } from '../ui/Etiqueta.jsx';
import { CuentaRegresiva } from '../rifas/CuentaRegresiva.jsx';

/** Franja destacada con la rifa que cierra antes y su cuenta regresiva. */
export function ProximaEnCerrar({ rifa }) {
  const premio = rifa.premios?.[0];
  const Dibujo = dibujoPremio(premio?.nombre);

  return (
    <article className="revelar noche relative isolate grid items-center gap-5 overflow-hidden rounded-3xl p-5 shadow-2xl shadow-tinta/25 sm:p-7 lg:grid-cols-[1.3fr_1fr]">
      <img
        src={fotoCausa(temaCausa(rifa.causa ?? {}).id)}
        alt=""
        className="absolute inset-0 -z-20 size-full object-cover"
      />
      <span
        className="absolute inset-0 -z-10 bg-linear-to-r from-tinta via-tinta/85 to-tinta/45"
        aria-hidden="true"
      />
      <div className="flex items-center justify-center gap-5">
        <span className="flex size-24 shrink-0 animate-flotar items-center justify-center rounded-3xl bg-ambar text-tinta shadow-xl max-sm:hidden">
          <Dibujo className="size-14" strokeWidth={1.4} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <Etiqueta icon={Timer} oscura>
            La próxima en cerrar
          </Etiqueta>
          <h2 className="mt-3 font-titulo text-2xl leading-tight font-extrabold sm:text-3xl">
            {premio?.nombre ?? rifa.nombre}
          </h2>
          <p className="mt-1 text-sm text-white/85">{rifa.nombre}</p>
          {rifa.causa && (
            <p className="mt-1.5 flex items-center justify-center gap-1.5 text-sm font-bold text-ambar">
              <HeartHandshake className="size-4 shrink-0" aria-hidden="true" /> {rifa.causa.nombre}
            </p>
          )}
        </div>
      </div>
      <div className="space-y-3">
        <CuentaRegresiva hasta={rifa.fechaFin} />
        <Button to={`/rifas/${rifa.rifaId}`} size="lg" className="w-full max-sm:px-4 max-sm:text-sm">
          Elegir por {formatearBs(rifa.precioTicket)} <ArrowRight />
        </Button>
      </div>
    </article>
  );
}
