import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { CalendarCheck, Clock, HeartHandshake, PackageCheck, SearchX, Ticket, Trophy } from 'lucide-react';
import { Compartir } from '../components/rifas/Compartir.jsx';
import { PremioSorteado } from '../components/sorteos/PremioSorteado.jsx';
import { Chispas, Franja } from '../components/ui/Adornos.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState, ErrorState, FullPageSpinner } from '../components/ui/Feedback.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { FOTOS } from '../datos/fotos.js';
import { getResultadoRifa } from '../features/rifas/publicApi.js';
import { extraerErrorApi } from '../utils/apiError.js';
import { formatearFecha } from '../utils/format.js';

const COLUMNAS = { 1: 'max-w-md', 2: 'max-w-4xl sm:grid-cols-2' };

export function ResultadoPublicoPage() {
  const { id } = useParams();
  const consulta = useQuery({
    queryKey: ['rifa-resultado', id],
    queryFn: () => getResultadoRifa(id),
    retry: false,
  });

  if (consulta.isPending) return <FullPageSpinner message="Buscando el resultado…" />;
  if (consulta.isError) {
    return <SinResultado id={id} error={consulta.error} onRetry={consulta.refetch} />;
  }

  const { rifa, sorteo, premios } = consulta.data;
  const numero = sorteo?.numeroGanadorPrincipal;
  const ganador = sorteo?.ganadorPrincipal;
  const datos = [
    [HeartHandshake, 'Causa', rifa.causa?.nombre],
    [CalendarCheck, 'Sorteo', formatearFecha(sorteo?.fecha)],
    [PackageCheck, 'Entregas', `${premios.filter((p) => p.reclamado).length} de ${premios.length}`],
  ];

  return (
    <>
      <section className="noche seccion relative isolate overflow-hidden">
        <img
          src={FOTOS.sorteo}
          alt=""
          className="absolute inset-0 -z-20 size-full animate-acercar object-cover"
        />
        <span className="absolute inset-0 -z-10 bg-tinta/80" aria-hidden="true" />
        <Chispas />
        <Franja className="absolute inset-x-0 bottom-0" />
        <div className="grid items-center gap-9 lg:grid-cols-[1fr_1.5fr]">
          <span className="relative mx-auto my-4 flex size-52 animate-brotar items-center justify-center rounded-full bg-radial-[at_32%_28%] from-amber-200 to-amber-500 shadow-2xl shadow-black/50 sm:size-60">
            <span className="absolute -inset-4 animate-girar rounded-full border-3 border-dashed border-ambar/70 [animation-duration:18s]" />
            <span className="flex size-32 flex-col items-center justify-center rounded-full bg-white text-tinta shadow-inner sm:size-36">
              <span className="text-[11px] font-extrabold tracking-widest uppercase">Ganó el</span>
              <strong className="font-titulo text-5xl leading-none font-extrabold tabular-nums sm:text-6xl">
                {numero ?? '—'}
              </strong>
            </span>
          </span>
          <div className="max-lg:text-center">
            <p className="inline-flex items-center gap-2 rounded-full bg-ambar px-3.5 py-1 text-xs font-extrabold text-tinta">
              <Trophy className="size-4" aria-hidden="true" /> Resultado del sorteo
            </p>
            <h1 className="mt-3 animate-linea font-titulo text-3xl leading-tight font-extrabold tracking-tight text-balance uppercase sm:text-4xl">
              {rifa.nombre}
            </h1>
            {ganador && (
              <p className="mt-2 text-lg">
                Felicidades, <strong className="text-ambar">@{ganador.alias}</strong> (
                {ganador.iniciales})
              </p>
            )}
            <dl className="mt-5 grid gap-2.5 text-left sm:grid-cols-3">
              {datos.map(([Icono, nombre, valor]) => (
                <div
                  key={nombre}
                  className="rounded-2xl border border-white/20 bg-white/10 p-3 backdrop-blur-sm"
                >
                  <dt className="flex items-center gap-1.5 text-xs text-white/75">
                    <Icono className="size-4 text-ambar" aria-hidden="true" /> {nombre}
                  </dt>
                  <dd className="mt-1 text-sm font-extrabold">{valor || '—'}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 flex flex-wrap gap-2 max-lg:justify-center">
              <Compartir
                titulo={`Resultado: ${rifa.nombre}`}
                texto={`Ya salió el resultado de «${rifa.nombre}»${numero ? `: ganó el ${numero}` : ''}.`}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="tono-verde seccion flex-1">
        <Titulo etiqueta="Premios" icon={Trophy} titulo="Un número para" resalte="cada premio" />
        <ol
          className={`revelar mx-auto mt-7 grid gap-4 ${COLUMNAS[premios.length] || 'sm:grid-cols-2 lg:grid-cols-3'}`}
        >
          {premios.map((premio, i) => (
            <PremioSorteado key={premio.premioId} premio={premio} puesto={i} />
          ))}
        </ol>
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-tinta/75">
          El sistema eligió los números al azar, solo entre los tickets pagados.
          {sorteo?.observacion && ` Nota del sorteo: «${sorteo.observacion}».`}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2.5">
          <Button to="/explorar">
            <Ticket /> Jugar en otra rifa
          </Button>
          <Button to="/sorteos" variant="secondary">
            Ver todos los sorteos
          </Button>
        </div>
      </section>
    </>
  );
}

function SinResultado({ id, error, onRetry }) {
  const { code, status } = extraerErrorApi(error);
  let aviso = <ErrorState onRetry={onRetry} />;
  if (code === 'RESULT_NOT_AVAILABLE') {
    aviso = (
      <EmptyState
        icon={Clock}
        title="Esta rifa todavía no se sorteó"
        description="El resultado aparecerá aquí apenas se realice el sorteo."
        action={<Button to={`/rifas/${id}`}>Ver la rifa</Button>}
      />
    );
  } else if ([400, 404].includes(status)) {
    aviso = (
      <EmptyState
        icon={SearchX}
        title="No encontramos este resultado"
        description="Revisa el enlace o búscalo entre los sorteos publicados."
        action={<Button to="/sorteos">Ver sorteos</Button>}
      />
    );
  }
  return <div className="tono-ambar seccion flex-1">{aviso}</div>;
}
