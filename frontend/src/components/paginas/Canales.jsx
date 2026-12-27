import { useState } from 'react';
import { Check, Copy, Headset, Mail, MessageCircle, Phone } from 'lucide-react';
import { CONTACTO, enlaceWhatsApp } from '../../datos/contacto.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const telefono = CONTACTO.telefono.replace(/\s/g, '');

const CANALES = [
  { acento: 'acento-verde', icono: LogoWhatsApp, nombre: 'WhatsApp', valor: CONTACTO.telefono, texto: 'Para pagos, premios y consultas rápidas.', accion: 'Abrir el chat', href: enlaceWhatsApp(), target: '_blank', rel: 'noreferrer' },
  { acento: 'acento-ambar', icono: Mail, nombre: 'Correo', valor: CONTACTO.correo, texto: 'Para enviar comprobantes o documentos.', accion: 'Escribir un correo', href: `mailto:${CONTACTO.correo}` },
  { acento: 'acento-petroleo', icono: Phone, nombre: 'Teléfono', valor: CONTACTO.telefono, texto: 'Si prefieres conversar con una persona.', accion: 'Llamar ahora', href: `tel:${telefono}` },
];

function Copiar({ valor }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(valor);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 1800);
      }}
      aria-label={copiado ? 'Copiado' : `Copiar ${valor}`}
      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-(--acento)/20 text-(--acento-texto) transition hover:scale-110"
    >
      {copiado ? <Check className="size-4 animate-brotar" /> : <Copy className="size-4" />}
    </button>
  );
}

/** Formas de contacto en tarjetas, con copia al portapapeles. */
export function Canales() {
  return (
    <section className="tono-verde seccion">
      <Titulo etiqueta="Contacto" icon={Headset} titulo="Elige cómo" resalte="hablamos" />
      <ul className="mt-7 grid gap-4 lg:grid-cols-3">
        {CANALES.map(({ acento, icono: Icono, nombre, valor, texto, accion, ...enlace }, i) => (
          <li
            key={nombre}
            style={{ '--i': i }}
            className={`revelar group overflow-hidden rounded-3xl bg-white shadow-xl shadow-tinta/10 transition duration-300 hover:-translate-y-1.5 ${acento}`}
          >
            <div className="relative isolate flex items-center gap-4 overflow-hidden bg-(--acento) p-5 text-(--sobre-acento)">
              <MessageCircle
                className="absolute -right-5 -bottom-8 -z-10 size-32 opacity-20 transition duration-500 group-hover:scale-110"
                aria-hidden="true"
              />
              <span className="flex size-14 items-center justify-center rounded-2xl bg-white text-(--acento-texto) shadow-lg transition duration-300 group-hover:-rotate-6">
                <Icono className="size-7" />
              </span>
              <h3 className="font-titulo text-2xl font-extrabold">{nombre}</h3>
            </div>
            <div className="space-y-3 p-5">
              <p className="text-sm text-tinta/75">{texto}</p>
              <p className="flex items-center justify-between gap-2">
                <strong className="min-w-0 truncate font-extrabold">{valor}</strong>
                <Copiar valor={valor} />
              </p>
              <Button className="w-full" {...enlace}>
                {accion}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
