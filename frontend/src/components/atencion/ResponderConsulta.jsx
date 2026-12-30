import { useState } from 'react';
import { Mail, Sparkles } from 'lucide-react';
import { crearEnlaceWhatsApp } from '../../datos/contacto.js';
import { esCorreo, motivoPorId, numeroWhatsApp } from '../../datos/consultas.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Button } from '../ui/Button.jsx';
import { Textarea } from '../ui/Input.jsx';

/** Prepara la respuesta y la abre en WhatsApp o en el correo, según el contacto que dejó la persona. */
export function ResponderConsulta({ consulta, onAbrir }) {
  const { consultaId, nombre, contacto, motivo } = consulta;
  const { respuestas, texto: tema } = motivoPorId(motivo);
  const personalizar = (texto) => texto.replace('{nombre}', nombre.split(' ')[0]);
  const [texto, setTexto] = useState(() => personalizar(respuestas[0][1]));
  const porCorreo = esCorreo(contacto);
  const asunto = `Rifas Solidarias: tu consulta ${consultaId} (${tema})`;
  const enlace = porCorreo
    ? { href: `mailto:${contacto}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(texto)}` }
    : { href: crearEnlaceWhatsApp(numeroWhatsApp(contacto), texto), target: '_blank', rel: 'noreferrer' };

  return (
    <div className="space-y-2.5 rounded-2xl bg-verde/12 p-3.5 acento-verde">
      <div className="flex flex-wrap items-center gap-1.5">
        <Sparkles className="size-4 text-(--acento-texto)" aria-hidden="true" />
        <span className="mr-1 text-xs font-bold">Respuestas sugeridas</span>
        {respuestas.map(([titulo, sugerida]) => (
          <button
            key={titulo}
            type="button"
            aria-pressed={texto === personalizar(sugerida)}
            onClick={() => setTexto(personalizar(sugerida))}
            className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-(--acento-texto) shadow-sm transition hover:-translate-y-0.5 aria-pressed:bg-(--acento) aria-pressed:text-(--sobre-acento)"
          >
            {titulo}
          </button>
        ))}
      </div>
      <Textarea
        id={`respuesta-${consultaId}`}
        aria-label="Tu respuesta"
        rows={4}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="min-w-40 flex-1 text-xs text-tinta/70">
          Se abre tu {porCorreo ? 'correo' : 'WhatsApp'} con el texto listo. Tú lo revisas y lo envías.
        </p>
        <Button size="sm" onClick={onAbrir} {...enlace}>
          {porCorreo ? <Mail /> : <LogoWhatsApp />} Responder por {porCorreo ? 'correo' : 'WhatsApp'}
        </Button>
      </div>
    </div>
  );
}
