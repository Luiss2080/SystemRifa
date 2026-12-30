import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, MessageCircleHeart } from 'lucide-react';
import { getApoyosPublicos } from '../../features/comunidad/comunidadApi.js';
import { TarjetaMensaje } from '../comunidad/TarjetaMensaje.jsx';
import { Button } from '../ui/Button.jsx';
import { ErrorState } from '../ui/Feedback.jsx';
import { Titulo } from '../ui/Titulo.jsx';
import { FormularioApoyo } from './FormularioApoyo.jsx';

const DE_ENTRADA = 6;
const POCOS = 3;

/** Muro de una causa: mensajes ya revisados y el formulario para sumar uno. */
export function MuroApoyo({ causaId }) {
  const [todos, setTodos] = useState(false);
  const { data, isError, isSuccess, refetch } = useQuery({
    queryKey: ['apoyos', 'causa', causaId],
    queryFn: () => getApoyosPublicos({ causaId, limit: 50 }),
  });
  const mensajes = data?.items ?? [];
  const visibles = todos ? mensajes : mensajes.slice(0, DE_ENTRADA);

  return (
    <section className="tono-ambar seccion">
      <Titulo
        etiqueta="Muro de apoyo"
        icon={MessageCircleHeart}
        titulo="Palabras que"
        resalte="también ayudan"
      />
      <div className="mt-7 grid items-start gap-5 lg:grid-cols-[21rem_minmax(0,1fr)]">
        <div className="revelar entra-izquierda lg:sticky lg:top-24">
          <FormularioApoyo causaId={causaId} />
        </div>
        <div>
          {isError && <ErrorState onRetry={refetch} />}
          {visibles.length > 0 && (
            <div className={`escalonado gap-4 ${visibles.length >= POCOS ? 'sm:columns-2' : ''}`}>
              {visibles.map((m, i) => (
                <TarjetaMensaje
                  key={m.mensajeId}
                  mensaje={m}
                  turno={i}
                  className="mb-4 break-inside-avoid"
                />
              ))}
            </div>
          )}
          {isSuccess && mensajes.length < POCOS && (
            <div className="flex flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed border-(--acento) bg-white/70 p-9 text-center">
              <MessageCircleHeart
                className="size-11 animate-flotar text-(--acento-texto)"
                aria-hidden="true"
              />
              <p className="font-titulo text-lg font-extrabold">
                {mensajes.length
                  ? 'Queda lugar para el tuyo'
                  : 'Este muro espera su primer mensaje'}
              </p>
              <p className="max-w-sm text-sm text-tinta/75">
                Unas palabras tuyas pueden animar a quienes trabajan por esta causa.
              </p>
            </div>
          )}
          {!todos && mensajes.length > DE_ENTRADA && (
            <div className="text-center">
              <Button onClick={() => setTodos(true)}>
                <ChevronDown /> Ver los {mensajes.length} mensajes
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
