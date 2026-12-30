import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Redes } from '../../components/ui/Redes.jsx';
import { useAjustes } from '../../hooks/useAjustes.js';
import { atencionAhora } from '../../utils/horario.js';

const DATO = 'flex items-center gap-1.5 whitespace-nowrap transition hover:text-ambar';

/** Franja sobre el encabezado: ciudad, atención, teléfono, correo y redes. */
export function BarraContacto() {
  const { contacto } = useAjustes();
  const { abierto } = atencionAhora(contacto.horario);

  return (
    <aside aria-label="Contacto y redes" className="noche">
      <div className="mx-auto flex min-h-10 max-w-7xl items-center justify-between gap-4 px-4 py-1.5 text-xs font-semibold max-md:justify-center lg:px-8">
        <ul className="flex items-center gap-5 max-md:hidden">
          <li className="flex items-center gap-1.5 whitespace-nowrap max-xl:hidden">
            <MapPin className="size-3.5 text-ambar" aria-hidden="true" /> {contacto.ciudad}
          </li>
          <li className="flex items-center gap-1.5 whitespace-nowrap" title={contacto.textoHorario}>
            <Clock className="size-3.5 text-ambar" aria-hidden="true" />
            <span className={`size-2 rounded-full ${abierto ? 'animate-latido bg-verde [--latido:var(--color-verde)]' : 'bg-white/45'}`} aria-hidden="true" />
            {abierto ? 'Atendiendo ahora' : 'Cerrado ahora'}
          </li>
          <li>
            <a href={`tel:+${contacto.whatsapp}`} className={DATO}>
              <Phone className="size-3.5 text-ambar" aria-hidden="true" /> {contacto.telefono}
            </a>
          </li>
          <li className="max-lg:hidden">
            <a href={`mailto:${contacto.correo}`} className={DATO}>
              <Mail className="size-3.5 text-ambar" aria-hidden="true" /> {contacto.correo}
            </a>
          </li>
        </ul>
        <Redes tamano="xs" />
      </div>
    </aside>
  );
}
