import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Check, FileWarning, MessageCircle, PencilRuler, Printer, Scale, ShieldCheck } from 'lucide-react';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { FOTOS } from '../datos/fotos.js';
import { LEGALES } from '../datos/legales.js';

const DOCUMENTOS = Object.entries(LEGALES).map(([id, documento]) => ({ id, ...documento }));

/** Apartado que se está leyendo, para marcarlo en el índice. */
function useVisible() {
  const [visible, setVisible] = useState(DOCUMENTOS[0].id);
  useEffect(() => {
    const observador = new IntersectionObserver(
      (entradas) => {
        const dentro = entradas.find((e) => e.isIntersecting);
        if (dentro) setVisible(dentro.target.id);
      },
      { rootMargin: '-25% 0px -65% 0px' }
    );
    DOCUMENTOS.forEach(({ id }) => observador.observe(document.getElementById(id)));
    return () => observador.disconnect();
  }, []);
  return visible;
}

export function LegalesPage() {
  const { hash } = useLocation();
  const visible = useVisible();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  return (
    <>
      <Portada
        titulo="Las reglas,"
        resalte="sin letra chica"
        miga="Centro legal"
        icon={Scale}
        foto={FOTOS.voluntarios}
        texto="Privacidad, términos, premios y almacenamiento, en frases cortas."
      />
      <section className="tono-petroleo seccion">
        <p className="revelar flex flex-col items-center gap-2 rounded-2xl bg-ambar p-4 text-sm font-semibold text-tinta shadow-lg shadow-tinta/10">
          <FileWarning className="size-6 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-extrabold">Borrador por revisar.</strong> Explica cómo funciona hoy
            la plataforma. Todavía no lo revisó un abogado ni reemplaza a un contrato.
          </span>
        </p>
        <div className="mt-5 grid items-start gap-5 lg:grid-cols-[17rem_1fr]">
          <nav
            aria-label="Índice legal"
            className="flex gap-2 overflow-x-auto [scrollbar-width:none] max-lg:-mx-4 max-lg:px-4 max-lg:pb-1 lg:sticky lg:top-24 lg:flex-col"
          >
            {DOCUMENTOS.map(({ id, titulo, resumen, icono: Icono, acento }) => (
              <a
                key={id}
                href={`#${id}`}
                aria-current={visible === id ? 'true' : undefined}
                className={`group flex shrink-0 items-center gap-3 rounded-2xl border border-tinta/10 bg-white p-2.5 shadow-sm transition duration-300 hover:border-(--acento) aria-[current=true]:bg-(--acento) aria-[current=true]:text-(--sobre-acento) aria-[current=true]:shadow-lg lg:aria-[current=true]:translate-x-2 ${acento}`}
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) group-aria-[current=true]:bg-white group-aria-[current=true]:text-(--acento-texto)">
                  <Icono className="size-5" aria-hidden="true" />
                </span>
                <span>
                  <strong className="block text-sm font-extrabold">{titulo}</strong>
                  <span className="block text-xs opacity-85 max-lg:hidden">{resumen}</span>
                </span>
              </a>
            ))}
            <Button variant="secondary" size="sm" onClick={() => window.print()} className="max-lg:hidden">
              <Printer /> Imprimir
            </Button>
          </nav>
          <div className="space-y-5">
            {DOCUMENTOS.map((documento) => (
              <Documento key={documento.id} {...documento} />
            ))}
          </div>
        </div>
      </section>
      <Llamado
        titulo="¿Algo no"
        resalte="quedó claro?"
        texto="Pregúntanos. Tu duda también sirve para mejorar este borrador."
        acciones={[
          { texto: 'Escribir al equipo', to: '/contacto', icon: MessageCircle },
          { texto: 'Ver las garantías', to: '/garantias', icon: ShieldCheck },
        ]}
      />
    </>
  );
}

function Documento({ id, titulo, resumen, icono: Icono, acento, apartados, porDefinir }) {
  return (
    <article
      id={id}
      className={`revelar scroll-mt-24 overflow-hidden rounded-3xl bg-white shadow-lg shadow-tinta/10 ${acento}`}
    >
      <header className="relative flex flex-col items-center gap-2 overflow-hidden bg-(--acento) px-5 py-4 text-(--sobre-acento) sm:px-6">
        <Icono className="absolute -right-4 -bottom-8 size-32 rotate-12 opacity-20" aria-hidden="true" />
        <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white text-(--acento-texto)">
          <Icono className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-titulo text-xl font-extrabold sm:text-2xl">{titulo}</h2>
          <p className="text-sm font-semibold">{resumen}</p>
        </div>
      </header>
      <div className="grid gap-4 p-5 sm:p-6 md:grid-cols-2">
        {apartados.map((apartado) => (
          <section key={apartado.titulo} className="rounded-2xl bg-(--acento)/8 p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
            <h3 className="font-extrabold">{apartado.titulo}</h3>
            <ul className="mt-2 space-y-2 text-left text-sm text-tinta/80">
              {apartado.puntos.map((punto) => (
                <li key={punto} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-(--acento-texto)" aria-hidden="true" />
                  {punto}
                </li>
              ))}
            </ul>
          </section>
        ))}
        {porDefinir.length > 0 && (
          <section
            className={`rounded-2xl border-2 border-dashed border-(--acento) bg-(--acento)/10 p-4 ${apartados.length % 2 ? '' : 'md:col-span-full'}`}
          >
            <h3 className="flex items-center justify-center gap-2 font-extrabold">
              <PencilRuler className="size-4 text-(--acento-texto)" aria-hidden="true" /> Falta definir
            </h3>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 text-left text-sm text-tinta/80">
              {porDefinir.map((punto) => (
                <li key={punto}>{punto}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
