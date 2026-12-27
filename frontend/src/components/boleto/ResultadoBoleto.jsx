import { ArrowRight, HeartHandshake, PackageCheck, Trophy } from 'lucide-react';
import { enlaceBoleto } from '../../utils/enlaceBoleto.js';
import { formatearFecha } from '../../utils/format.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { CodigoQr } from '../ui/CodigoQr.jsx';
import { Confeti } from '../ui/Confeti.jsx';
import { ESTADOS_BOLETO } from './estadoBoleto.js';

/** Boleto consultado con su sello de estado. */
export function ResultadoBoleto({ dato }) {
  const { rifa, numero, id, premio } = dato;
  const { texto, detalle, icono: Icono, acento, color } = ESTADOS_BOLETO[id];
  const sorteada = rifa.estado === 'FINALIZADA';

  return (
    <article
      className={`relative grid w-full animate-abrir overflow-hidden rounded-3xl bg-white text-tinta shadow-2xl sm:grid-cols-[1fr_auto] ${acento}`}
    >
      {id === 'gano' && <Confeti />}
      <div className="flex flex-col gap-3 p-5 sm:p-6">
        <p className="flex items-center gap-2 self-start rounded-full bg-(--acento) px-4 py-1.5 font-titulo text-lg font-extrabold text-(--sobre-acento) shadow-lg">
          <Icono className="size-5" aria-hidden="true" /> {texto}
        </p>
        <div className="flex items-center gap-4">
          <Bolillo numero={numero} color={color} className="size-20 shrink-0 animate-saltar text-3xl" />
          <div className="min-w-0">
            <h3 className="font-titulo text-lg leading-tight font-extrabold">{rifa.nombre}</h3>
            <p className="mt-1 text-sm text-tinta/75">
              Boleto {numero}. {detalle}
            </p>
          </div>
        </div>
        {premio && (
          <p className="flex items-center gap-2 rounded-2xl bg-ambar/20 p-3 text-sm font-extrabold">
            <Trophy className="size-5 shrink-0 text-ambar-oscuro" aria-hidden="true" /> {premio.nombre}
            {premio.reclamado && (
              <span className="ml-auto flex items-center gap-1 text-xs text-verde-oscuro">
                <PackageCheck className="size-4" aria-hidden="true" /> Entregado
              </span>
            )}
          </p>
        )}
        <p className="flex items-center gap-2 text-xs font-semibold text-tinta/70">
          <HeartHandshake className="size-4 shrink-0 text-(--acento-texto)" aria-hidden="true" />
          {rifa.causa?.nombre} · Fecha de cierre: {formatearFecha(rifa.fechaFin)}
        </p>
        <Button
          to={sorteada ? `/rifas/${rifa.rifaId}/resultado` : `/rifas/${rifa.rifaId}`}
          size="sm"
          className="self-start"
        >
          {sorteada ? 'Ver el resultado' : 'Ver la rifa'} <ArrowRight />
        </Button>
      </div>
      <div className="flex flex-col items-center justify-center gap-1.5 border-tinta/20 bg-(--acento)/12 p-4 max-sm:hidden sm:border-l-2 sm:border-dashed">
        <CodigoQr valor={enlaceBoleto(rifa.rifaId, numero)} className="size-32" />
        <span className="text-[11px] font-bold">Comparte esta consulta</span>
      </div>
    </article>
  );
}
