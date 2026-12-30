import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { X } from 'lucide-react';
import { Boli } from './Boli.jsx';
import { Chat } from './Chat.jsx';
import { LogoWhatsApp } from './LogoWhatsApp.jsx';
import { useChat } from './useChat.js';
import { WhatsApp } from './WhatsApp.jsx';

const INVITACIONES = {
  '/': '¿Te ayudo a elegir una rifa?',
  '/explorar': '¿Buscas un premio en especial?',
  '/organizar': '¿Tienes una causa? Te explico cómo publicarla.',
  '/sorteos': '¿Quieres saber cómo se elige al ganador?',
};
const DEMORA_MS = 5000;
const CLAVE = 'rifas_invitacion';

/** Botones flotantes de Boli y WhatsApp. Nunca hay dos ventanas abiertas a la vez. */
export function Asistente() {
  const { pathname } = useLocation();
  const chat = useChat();
  const [ventana, setVentana] = useState(null);
  const [invita, setInvita] = useState(false);
  const cerrar = () => setVentana(null);
  const frase = INVITACIONES[pathname];

  useEffect(() => {
    if (!frase || sessionStorage.getItem(CLAVE)) return undefined;
    const id = setTimeout(() => setInvita(true), DEMORA_MS);
    return () => clearTimeout(id);
  }, [frase]);

  useEffect(() => {
    const abrir = () => setVentana('chat');
    window.addEventListener('open-help-widget', abrir);
    return () => window.removeEventListener('open-help-widget', abrir);
  }, []);

  useEffect(() => {
    if (!ventana) return undefined;
    const alTeclear = (e) => e.key === 'Escape' && setVentana(null);
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [ventana]);

  function descartar() {
    sessionStorage.setItem(CLAVE, '1');
    setInvita(false);
  }

  function abrir(cual) {
    descartar();
    setVentana(cual);
  }

  if (ventana === 'chat') return <Chat chat={chat} onCerrar={cerrar} />;
  if (ventana === 'whatsapp') return <WhatsApp onCerrar={cerrar} />;

  return (
    <div className="fixed right-4 bottom-4 z-30 flex flex-col items-end gap-3 sm:right-5 sm:bottom-5">
      {invita && frase && (
        <div className="relative max-w-56 animate-aparecer rounded-2xl rounded-br-md bg-white p-3 pr-8 text-sm font-bold shadow-xl shadow-tinta/20 ring-1 ring-tinta/10">
          <button type="button" onClick={() => abrir('chat')} className="text-left">
            {frase}
          </button>
          <button
            type="button"
            onClick={descartar}
            aria-label="Descartar"
            className="absolute top-1.5 right-1.5 rounded-full p-1 text-tinta/50 hover:bg-tinta/5"
          >
            <X className="size-3.5" />
          </button>
        </div>
      )}
      <button
        type="button"
        onClick={() => abrir('chat')}
        aria-label="Preguntar a Boli"
        className="group relative flex size-15 items-center justify-center rounded-full bg-white shadow-xl shadow-tinta/25 ring-2 ring-ambar transition hover:scale-110"
      >
        <span className="absolute inset-0 animate-onda rounded-full border-2 border-ambar" />
        <Boli className="size-12 transition group-hover:-rotate-6" />
      </button>
      <button
        type="button"
        onClick={() => abrir('whatsapp')}
        aria-label="Escribir por WhatsApp"
        className="flex size-15 items-center justify-center rounded-full bg-[#25d366] text-white shadow-xl shadow-tinta/25 transition hover:scale-110 hover:-rotate-6"
      >
        <LogoWhatsApp className="size-7" />
      </button>
    </div>
  );
}
