import { useEffect, useState } from 'react';
import { LogoWhatsApp } from '../../components/asistente/LogoWhatsApp.jsx';
import { useAjustes } from '../../hooks/useAjustes.js';

const EJEMPLOS = [
  'publicar una rifa para mi causa',
  'ayuda con mi pago',
  'saber si mi número ganó',
  'coordinar la entrega de un premio',
];
const CAMBIO_MS = 2800;

/** Banda de llamada del pie: completa la frase y sigue la conversación por WhatsApp. */
export function Necesito() {
  const { enlaceWhatsApp } = useAjustes();
  const [texto, setTexto] = useState('');
  const [ejemplo, setEjemplo] = useState(0);
  const limpio = texto.trim();

  useEffect(() => {
    if (limpio || matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const reloj = setInterval(() => setEjemplo((i) => (i + 1) % EJEMPLOS.length), CAMBIO_MS);
    return () => clearInterval(reloj);
  }, [limpio]);

  function enviar(e) {
    e.preventDefault();
    const mensaje = limpio ? `Hola, necesito ${limpio}` : undefined;
    window.open(enlaceWhatsApp(mensaje), '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="mx-auto grid max-w-7xl items-center gap-x-10 gap-y-5 px-4 pt-9 pb-7 text-center lg:grid-cols-[5fr_7fr] lg:px-8">
      <div className="flex items-center justify-center gap-4 max-sm:flex-col">
        <span className="relative flex size-16 shrink-0 animate-flotar items-center justify-center rounded-3xl bg-[#25d366] text-white shadow-xl shadow-black/25">
          <LogoWhatsApp className="size-9" />
        </span>
        <div>
          <h2 className="text-2xl leading-tight font-extrabold text-balance sm:text-3xl">
            Cuéntanos qué necesitas. <span className="text-ambar">Te respondemos.</span>
          </h2>
          <p className="mt-1 text-sm text-white/80">Completa la frase y seguimos por WhatsApp.</p>
        </div>
      </div>
      <form
        onSubmit={enviar}
        className="flex items-center gap-2 rounded-full border border-ambar/60 bg-tinta/70 p-1.5 shadow-xl shadow-black/20 transition focus-within:border-ambar focus-within:ring-4 focus-within:ring-ambar/25"
      >
        <label className="flex h-12 min-w-0 flex-1 items-center gap-2 pl-4 text-left">
          <strong className="shrink-0 text-ambar">Necesito</strong>
          <input
            value={texto}
            maxLength={300}
            onChange={(e) => setTexto(e.target.value)}
            placeholder={`${EJEMPLOS[ejemplo]}…`}
            aria-label="Necesito… cuéntanos qué"
            className="h-12 w-full min-w-0 truncate bg-transparent text-white outline-none placeholder:text-white/65"
          />
        </label>
        <button
          type="submit"
          aria-label="Enviar por WhatsApp"
          className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-[#25d366] text-sm font-extrabold text-tinta transition hover:-translate-y-0.5 hover:shadow-lg max-sm:w-12 sm:px-6"
        >
          <LogoWhatsApp className="size-5" /> <span className="max-sm:hidden">Enviar por WhatsApp</span>
        </button>
      </form>
    </div>
  );
}
