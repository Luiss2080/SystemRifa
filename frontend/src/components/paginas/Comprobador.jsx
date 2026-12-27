import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, PartyPopper, SearchCheck, Ticket } from 'lucide-react';
import { getResultadoRifa } from '../../features/rifas/publicApi.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { Select } from '../ui/Select.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const numeroDe = (premio) => premio.numeroTicketGanador;

/** Comprueba si un número salió en un sorteo ya publicado. */
export function Comprobador({ sorteos }) {
  const [rifaId, setRifaId] = useState(sorteos[0].rifaId);
  const [numero, setNumero] = useState('');
  const [consultado, setConsultado] = useState(null);
  const { data, isPending, isError } = useQuery({
    queryKey: ['resultado', String(rifaId)],
    queryFn: () => getResultadoRifa(rifaId),
  });
  const premios = data?.premios ?? [];
  const premio = premios.find((p) => numeroDe(p) === consultado);

  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="Comprobador" icon={SearchCheck} titulo="¿Salió" resalte="tu número?" />
      <div className="revelar mt-7 grid overflow-hidden rounded-3xl bg-white shadow-xl shadow-tinta/15 lg:grid-cols-[1fr_1.1fr]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setConsultado(Number(numero));
          }}
          className="flex flex-col justify-center gap-4 p-5 sm:p-7"
        >
          <Select
            id="rifa-comprobar"
            label="Rifa sorteada"
            value={rifaId}
            onValueChange={(valor) => {
              setRifaId(valor);
              setConsultado(null);
            }}
            options={sorteos.map((s) => ({ value: s.rifaId, label: s.nombreRifa }))}
          />
          <Input
            id="numero-comprobar"
            label="Tu número"
            icon={Ticket}
            type="number"
            min={1}
            inputMode="numeric"
            placeholder="Por ejemplo, 18"
            required
            value={numero}
            onChange={(e) => {
              setNumero(e.target.value);
              setConsultado(null);
            }}
          />
          <Button type="submit" size="lg" loading={isPending} disabled={isError}>
            Comprobar número
          </Button>
        </form>

        <div
          aria-live="polite"
          className="noche relative isolate flex min-h-64 flex-col items-center justify-center gap-4 p-6 text-center"
        >
          {isError && <p>No se pudo cargar este resultado. Inténtalo otra vez en un momento.</p>}
          {!isError && consultado === null && (
            <>
              <span className="flex items-center gap-3" aria-hidden="true">
                <Bolillo numero="?" className="animate-flotar" />
                <Bolillo numero="?" color="ambar" className="size-24 animate-flotar text-4xl [animation-delay:-2s]" />
                <Bolillo numero="?" color="petroleo" className="animate-flotar [animation-delay:-4s]" />
              </span>
              <p className="max-w-xs text-white/85">
                Escribe el número que compraste y míralo contra los premios publicados.
              </p>
            </>
          )}
          {!isError && consultado !== null && (
            <div key={consultado} className="flex animate-abrir flex-col items-center gap-3">
              <Bolillo numero={consultado} color={premio ? 'ambar' : 'petroleo'} className="size-28 text-4xl" />
              {premio ? (
                <p className="font-titulo text-xl font-extrabold">
                  <PartyPopper className="mr-2 inline size-6 text-ambar" aria-hidden="true" />
                  ¡Salió! Ganó «{premio.nombre}».
                </p>
              ) : (
                <p>
                  Este número no salió premiado. Ganaron:{' '}
                  <strong className="text-ambar">
                    {premios.map(numeroDe).filter(Boolean).join(', ')}
                  </strong>
                </p>
              )}
              <Button to={`/rifas/${rifaId}/resultado`} size="sm" variant="vidrio">
                Ver el resultado completo <ArrowRight />
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
