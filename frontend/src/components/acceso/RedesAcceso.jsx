import { Facebook, Instagram, Mail, Music2, Phone } from 'lucide-react';
import { useAjustes } from '../../hooks/useAjustes.js';
import { LogoWhatsApp } from '../asistente/LogoWhatsApp.jsx';

/** Redes y contacto guardados en Ajustes. Las redes sin enlace no aparecen. */
export function RedesAcceso({ claro = false, className = '' }) {
  const { contacto, enlaceWhatsApp } = useAjustes();
  const enlaces = [
    ['WhatsApp', enlaceWhatsApp(), LogoWhatsApp],
    ['Facebook', contacto.facebook, Facebook],
    ['Instagram', contacto.instagram, Instagram],
    ['TikTok', contacto.tiktok, Music2],
    ['Llamar', `tel:+${contacto.whatsapp}`, Phone],
    ['Escribir un correo', `mailto:${contacto.correo}`, Mail],
  ].filter(([, enlace]) => enlace);

  return (
    <ul
      aria-label="Redes y contacto"
      className={`flex flex-wrap items-center justify-center gap-2.5 ${className}`}
    >
      {enlaces.map(([nombre, enlace, Icono]) => (
        <li key={nombre}>
          <a
            href={enlace}
            title={nombre}
            aria-label={nombre}
            {...(enlace.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
            className={`group flex size-11 items-center justify-center rounded-full border transition duration-300 hover:-translate-y-1 hover:border-ambar hover:bg-ambar hover:text-tinta hover:shadow-lg ${
              claro
                ? 'border-white/25 bg-white/12 text-white backdrop-blur-sm'
                : 'border-tinta/10 bg-white text-petroleo-oscuro shadow-sm'
            }`}
          >
            <Icono
              className="size-5 transition duration-300 group-hover:scale-110"
              aria-hidden="true"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
