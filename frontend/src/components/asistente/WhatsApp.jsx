import { useState } from 'react';
import { CheckCheck, Send, X } from 'lucide-react';
import { useAjustes } from '../../hooks/useAjustes.js';
import { LogoWhatsApp } from './LogoWhatsApp.jsx';

const MOTIVOS = [
  ['Mi pago', 'Hola, quiero consultar por la verificación de mi pago.'],
  ['Mis números', 'Hola, necesito ayuda con mis números reservados.'],
  ['Organizar', 'Hola, quiero organizar una rifa solidaria.'],
  ['Entrega', 'Hola, quiero coordinar la entrega de un premio.'],
];

/** Ventana para preparar el mensaje antes de abrir WhatsApp. */
export function WhatsApp({ onCerrar }) {
  const { contacto, enlaceWhatsApp } = useAjustes();
  const [mensaje, setMensaje] = useState(MOTIVOS[0][1]);

  return (
    <section
      aria-label="Escribir por WhatsApp"
      className="fixed right-3 bottom-3 z-50 w-[min(23rem,calc(100vw-1.5rem))] origin-bottom-right animate-abrir overflow-hidden rounded-3xl bg-white shadow-2xl shadow-tinta/30 sm:right-5 sm:bottom-5"
    >
      <header className="flex items-center gap-3 bg-[#075e54] px-4 py-3 text-white">
        <span className="flex size-11 items-center justify-center rounded-full bg-[#25d366]">
          <LogoWhatsApp className="size-6" />
        </span>
        <div className="flex-1">
          <p className="font-extrabold">Atención por WhatsApp</p>
          <p className="text-xs text-white/85">{contacto.telefono}</p>
        </div>
        <button
          type="button"
          onClick={onCerrar}
          aria-label="Cerrar"
          className="flex size-9 items-center justify-center rounded-full transition hover:rotate-90 hover:bg-white/15"
        >
          <X className="size-5" />
        </button>
      </header>
      <div className="space-y-3 bg-[#efe7dd] p-4">
        <p className="w-fit max-w-[88%] animate-aparecer rounded-2xl rounded-tl-md bg-white px-3.5 py-2.5 text-sm shadow-sm">
          ¡Hola! Elige un motivo o escribe tu mensaje y te respondemos en horario de atención.
        </p>
        <div className="escalonado flex flex-wrap gap-1.5">
          {MOTIVOS.map(([titulo, texto]) => (
            <button
              key={titulo}
              type="button"
              aria-pressed={mensaje === texto}
              onClick={() => setMensaje(texto)}
              className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#075e54] shadow-sm transition hover:-translate-y-0.5 aria-pressed:bg-[#075e54] aria-pressed:text-white"
            >
              {titulo}
            </button>
          ))}
        </div>
        <div className="ml-auto w-[92%] rounded-2xl rounded-br-md bg-[#d9fdd3] p-2.5 shadow-sm">
          <textarea
            rows={3}
            value={mensaje}
            onChange={(e) => setMensaje(e.target.value)}
            aria-label="Tu mensaje"
            className="w-full resize-none bg-transparent px-1 text-sm focus:outline-none"
          />
          <CheckCheck className="ml-auto size-4 text-[#53bdeb]" aria-hidden="true" />
        </div>
      </div>
      <div className="p-3">
        <a
          href={enlaceWhatsApp(mensaje.trim() || undefined)}
          target="_blank"
          rel="noreferrer"
          onClick={onCerrar}
          className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#25d366] font-extrabold text-[#053b2f] transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <Send className="size-4" aria-hidden="true" /> Abrir WhatsApp
        </a>
        <p className="mt-2 text-center text-[11px] text-tinta/65">{contacto.textoHorario}</p>
      </div>
    </section>
  );
}
