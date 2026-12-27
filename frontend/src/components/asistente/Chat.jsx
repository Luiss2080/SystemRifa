import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Send, X } from 'lucide-react';
import { SUGERENCIAS } from '../../datos/asistente.js';
import { formatearBs, tiempoRestante } from '../../utils/format.js';
import { Boli } from './Boli.jsx';

/** Ventana de conversación con Boli. */
export function Chat({ chat, onCerrar }) {
  const [texto, setTexto] = useState('');
  const fin = useRef(null);
  const { mensajes, escribiendo, preguntar, elegir, reiniciar } = chat;
  const usados = mensajes.map((m) => m.tema);
  const pendientes = SUGERENCIAS.filter(({ id }) => !usados.includes(id)).slice(0, 4);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [mensajes, escribiendo]);

  function enviar(e) {
    e.preventDefault();
    if (!texto.trim()) return;
    preguntar(texto);
    setTexto('');
  }

  return (
    <section
      aria-label="Conversación con Boli"
      className="fixed right-3 bottom-3 z-50 flex h-[min(36rem,calc(100dvh-1.5rem))] w-[min(24rem,calc(100vw-1.5rem))] origin-bottom-right animate-abrir flex-col overflow-hidden rounded-3xl border border-tinta/10 bg-white shadow-2xl shadow-tinta/30 sm:right-5 sm:bottom-5"
    >
      <header className="noche flex items-center gap-3 px-4 py-3">
        <Boli className="size-12" saluda />
        <div className="flex-1">
          <p className="font-titulo font-extrabold">Boli</p>
          <p className="flex items-center gap-1.5 text-xs text-white/80">
            <span className="size-2 animate-latido rounded-full bg-verde [--latido:var(--color-verde)]" />
            Asistente automático
          </p>
        </div>
        <button
          type="button"
          onClick={reiniciar}
          aria-label="Empezar de nuevo"
          title="Empezar de nuevo"
          className="flex size-9 items-center justify-center rounded-full transition hover:bg-white/15"
        >
          <RotateCcw className="size-4" />
        </button>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar conversación"
          className="flex size-9 items-center justify-center rounded-full transition hover:rotate-90 hover:bg-white/15"
        >
          <X className="size-5" />
        </button>
      </header>

      <div className="fondo-cuadricula flex-1 space-y-3 overflow-y-auto overscroll-contain bg-nube p-4" aria-live="polite">
        {mensajes.map((m) => (
          <Mensaje key={m.id} {...m} onIr={onCerrar} />
        ))}
        {escribiendo && (
          <div className="flex w-fit gap-1 rounded-2xl rounded-bl-md bg-white px-4 py-3.5 shadow-sm">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-2 animate-escribir rounded-full bg-petroleo"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>
        )}
        {!escribiendo && (
          <div className="escalonado flex flex-wrap gap-1.5">
            {pendientes.map(({ id, texto: opcion }) => (
              <button
                key={id}
                type="button"
                onClick={() => elegir(id)}
                className="rounded-full border border-petroleo/40 bg-white px-3 py-1.5 text-xs font-bold text-petroleo-oscuro transition hover:-translate-y-0.5 hover:bg-petroleo hover:text-white"
              >
                {opcion}
              </button>
            ))}
          </div>
        )}
        <span ref={fin} />
      </div>

      <form onSubmit={enviar} className="flex gap-2 border-t border-tinta/10 p-3">
        <input
          autoFocus
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escribe tu pregunta…"
          aria-label="Tu pregunta"
          maxLength={200}
          className="h-11 min-w-0 flex-1 rounded-full border border-tinta/15 px-4 text-sm focus:border-petroleo focus:ring-4 focus:ring-petroleo/15 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!texto.trim()}
          aria-label="Enviar"
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-petroleo text-white transition hover:scale-105 disabled:opacity-40"
        >
          <Send className="size-4" />
        </button>
      </form>
    </section>
  );
}

function Mensaje({ mio, texto, enlace, rifas, onIr }) {
  if (mio) {
    return (
      <p className="ml-auto w-fit max-w-[85%] animate-mia rounded-2xl rounded-br-md bg-petroleo px-3.5 py-2.5 text-sm text-white">
        {texto}
      </p>
    );
  }
  return (
    <div className="max-w-[92%] animate-aparecer space-y-2">
      <p className="w-fit rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-sm shadow-sm">
        {texto}
      </p>
      {rifas?.map((r) => (
        <Link
          key={r.rifaId}
          to={`/rifas/${r.rifaId}`}
          onClick={onIr}
          className="flex items-center justify-between gap-3 rounded-2xl border border-ambar/50 bg-white p-3 transition hover:-translate-y-0.5 hover:shadow-md"
        >
          <span className="min-w-0">
            <span className="block truncate text-sm font-extrabold">{r.nombre}</span>
            <span className="text-xs text-tinta/70">
              {r.ticketsDisponibles} números libres · cierra en {tiempoRestante(r.fechaFin)}
            </span>
          </span>
          <span className="shrink-0 rounded-full bg-ambar px-2.5 py-1 text-xs font-extrabold">
            {formatearBs(r.precioTicket)}
          </span>
        </Link>
      ))}
      {enlace && (
        <Link
          to={enlace.to}
          onClick={onIr}
          className="inline-flex items-center gap-1.5 rounded-full bg-ambar px-3.5 py-2 text-xs font-extrabold transition hover:-translate-y-0.5 hover:shadow-md"
        >
          {enlace.texto} <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
