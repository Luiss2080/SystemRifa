import { Link } from 'react-router-dom';
import { temaCausa } from '../../datos/causas.js';
import { dibujoPremio } from '../../datos/premios.js';
import { formatearBs } from '../../utils/format.js';

/** Dos cintas cruzadas que no se detienen: premios en juego y causas que se apoyan. */
export function Cinta({ rifas, causas }) {
  const premios = rifas.flatMap((r) =>
    (r.premios ?? []).map((p) => ({
      id: p.premioId,
      to: `/rifas/${r.rifaId}`,
      Icono: dibujoPremio(p.nombre),
      texto: p.nombre,
      dato: formatearBs(p.valor),
    }))
  );
  const apoyos = causas.map((c) => ({
    id: c.causaId,
    to: `/explorar?causa=${c.causaId}`,
    Icono: temaCausa(c).icono,
    texto: c.nombre,
  }));
  if (!premios.length || !apoyos.length) return null;

  return (
    <section aria-label="Premios y causas" className="relative z-10 overflow-hidden bg-petroleo py-7">
      <Tira items={premios} className="-rotate-1 bg-ambar text-tinta" />
      <Tira items={apoyos} inversa className="-mt-1 rotate-1 bg-verde text-tinta" />
    </section>
  );
}

const LARGO_MINIMO = 10;

function Tira({ items, inversa, className }) {
  const veces = Math.ceil(LARGO_MINIMO / items.length);
  const fila = Array.from({ length: veces }, () => items).flat();
  return (
    <div className={`-mx-4 shadow-xl shadow-tinta/25 ${className}`}>
      <div
        className={`flex w-max animate-cinta hover:[animation-play-state:paused] ${inversa ? '[animation-direction:reverse]' : ''}`}
      >
        {[0, 1].map((copia) => (
          <ul key={copia} aria-hidden={copia === 1} className="flex shrink-0">
            {fila.map(({ id, to, Icono, texto, dato }, i) => (
              <li key={`${id}-${i}`}>
                <Link
                  to={to}
                  tabIndex={copia || i >= items.length ? -1 : undefined}
                  className="flex items-center gap-2.5 px-6 py-3 font-titulo font-extrabold whitespace-nowrap transition hover:scale-105"
                >
                  <Icono className="size-5" aria-hidden="true" />
                  {texto}
                  {dato && (
                    <span className="rounded-full bg-tinta px-2.5 py-0.5 text-xs text-white">{dato}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
