import { useQuery } from '@tanstack/react-query';
import { MessageCircleHeart, PenLine } from 'lucide-react';
import { getApoyosPublicos } from '../../features/comunidad/comunidadApi.js';
import { TarjetaMensaje } from '../comunidad/TarjetaMensaje.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const EN_FILA = 7;
const DOS_FILAS = 6;

/** Mensajes de la comunidad en movimiento. La sección solo existe si hay mensajes publicados. */
export function Apoyo() {
  const { data } = useQuery({
    queryKey: ['apoyos', 'inicio'],
    queryFn: () => getApoyosPublicos({ limit: 24 }),
  });
  const mensajes = data?.items ?? [];
  if (mensajes.length === 0) return null;

  const mitad = Math.ceil(mensajes.length / 2);
  const filas =
    mensajes.length >= DOS_FILAS ? [mensajes.slice(0, mitad), mensajes.slice(mitad)] : [mensajes];

  return (
    <section className="tono-petroleo seccion overflow-hidden">
      <Titulo
        etiqueta="Muro de apoyo"
        icon={MessageCircleHeart}
        titulo="La comunidad"
        resalte="les escribe"
        texto="Mensajes de personas con cuenta para las causas de la plataforma."
      />
      <div className="revelar mx-[calc(50%-50vw)] mt-6 space-y-1">
        {filas.map((fila, i) => (
          <Tira key={i} mensajes={fila} inversa={i === 1} />
        ))}
      </div>
      <div className="mt-5 text-center">
        <Button to="/causas">
          <PenLine /> Escribirle a una causa
        </Button>
      </div>
    </section>
  );
}

/** Fila sin fin: la lista se repite hasta llenar el ancho y luego se duplica para el bucle. */
function Tira({ mensajes, inversa }) {
  const veces = Math.ceil(EN_FILA / mensajes.length);
  const fila = Array.from({ length: veces }, () => mensajes).flat();
  return (
    <div
      className={`flex w-max animate-cinta py-2 [animation-duration:60s] hover:[animation-play-state:paused] ${inversa ? '[animation-direction:reverse]' : ''}`}
    >
      {[0, 1].map((copia) => (
        <ul key={copia} aria-hidden={copia === 1} className="flex shrink-0">
          {fila.map((m, i) => (
            <li
              key={`${m.mensajeId}-${i}`}
              aria-hidden={i >= mensajes.length || undefined}
              className="flex w-76 px-2"
            >
              <TarjetaMensaje
                mensaje={m}
                turno={(i % mensajes.length) + (inversa ? 1 : 0)}
                conCausa
                className="w-full"
              />
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}
