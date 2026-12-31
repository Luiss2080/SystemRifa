import { Mail, Phone } from 'lucide-react';
import { useAjustes } from '../../hooks/useAjustes.js';
import { Redes } from '../ui/Redes.jsx';

/** Redes, teléfono y correo del ingreso. Los datos salen de Ajustes. */
export function RedesAcceso({ className = '' }) {
  const { contacto } = useAjustes();
  const directos = [
    ['Llamar', `tel:+${contacto.whatsapp}`, Phone],
    ['Escribir un correo', `mailto:${contacto.correo}`, Mail],
  ];

  return (
    <Redes nota className={className}>
      {directos.map(([nombre, enlace, Icono]) => (
        <li key={nombre}>
          <a
            href={enlace}
            title={nombre}
            aria-label={nombre}
            className="flex size-11 items-center justify-center rounded-full border border-white/35 bg-white/15 text-white backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-ambar hover:bg-ambar hover:text-tinta hover:shadow-lg"
          >
            <Icono className="size-5" aria-hidden="true" />
          </a>
        </li>
      ))}
    </Redes>
  );
}
