import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Camera, Clock, Headset, Mail, MapPin, Scale, Ticket } from 'lucide-react';
import { LogoWhatsApp } from '../../components/asistente/LogoWhatsApp.jsx';
import { Chispas, Franja } from '../../components/ui/Adornos.jsx';
import { BrandLogo } from '../../components/ui/BrandLogo.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Redes } from '../../components/ui/Redes.jsx';
import { LEGALES } from '../../datos/legales.js';
import { MENU_WEB } from '../../datos/menuWeb.js';
import { useAjustes } from '../../hooks/useAjustes.js';
import { CreditosFotos } from './CreditosFotos.jsx';
import { Necesito } from './Necesito.jsx';

const ICONO =
  'flex size-7 shrink-0 items-center justify-center rounded-lg bg-white/12 text-ambar transition duration-300 group-hover:scale-110 group-hover:-rotate-6 group-hover:bg-ambar group-hover:text-tinta [&>svg]:size-3.5';

export function Pie() {
  const { contacto, enlaceWhatsApp } = useAjustes();
  const [creditos, setCreditos] = useState(false);
  const datos = [
    [MapPin, contacto.ciudad],
    [Mail, contacto.correo, `mailto:${contacto.correo}`],
    [LogoWhatsApp, contacto.telefono, enlaceWhatsApp()],
    [Clock, contacto.textoHorario],
  ];

  return (
    <footer className="noche relative isolate overflow-hidden">
      <Franja />
      <Chispas />
      <Necesito />

      <div className="border-t border-white/15">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-3 sm:gap-x-6 gap-y-8 px-4 py-9 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1.05fr_1.05fr_1.3fr] lg:gap-0 lg:divide-x lg:divide-white/15 lg:px-8">
          <div className="flex flex-col items-center justify-center text-center max-lg:col-span-2 lg:pr-6">
            <BrandLogo dark size="lg" />
            <p className="mt-3 max-w-xs text-sm text-balance text-white/80">
              Rifas para apoyar causas reales, con pagos verificados y resultados públicos.
            </p>
            <Button to="/explorar" variant="amber" size="sm" className="mt-4">
              <Ticket /> Ver rifas
            </Button>
            <Redes tamano="sm" nota className="mt-5" />
          </div>

          {MENU_WEB.map(({ id, texto, icono, enlaces }) => (
            <nav key={id} aria-label={texto} className="max-sm:last-of-type:col-span-2 lg:px-5">
              <Rotulo icono={icono}>{texto}</Rotulo>
              <ul className="mx-auto mt-4 w-fit space-y-1.5 text-sm">
                {enlaces.map(({ to, texto: nombre, icono: Icono }) => (
                  <li key={to}>
                    <Link to={to} className="group flex items-center gap-2.5 text-white/85 transition hover:translate-x-1 hover:text-ambar">
                      <span className={ICONO}>
                        <Icono aria-hidden="true" />
                      </span>
                      {nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          <address className="max-sm:col-span-2 not-italic lg:pl-5">
            <Rotulo icono={Headset}>Contacto</Rotulo>
            <ul className="mx-auto mt-4 max-w-72 space-y-2 text-sm text-white/85">
              {datos.map(([Icono, texto, href]) => {
                const Pieza = href ? 'a' : 'span';
                return (
                  <li key={texto}>
                    <Pieza
                      {...(href && { href })}
                      {...(href?.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
                      className={`group flex items-center gap-2.5 ${href ? 'transition hover:text-ambar' : ''}`}
                    >
                      <span className={ICONO}>
                        <Icono aria-hidden="true" />
                      </span>
                      <span className="min-w-0 wrap-anywhere">{texto}</span>
                    </Pieza>
                  </li>
                );
              })}
            </ul>
          </address>
        </div>
      </div>

      <div className="border-t border-white/15 bg-tinta/40">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-2.5 px-4 pt-4 pb-24 text-center text-xs text-white/80 lg:px-8 lg:pb-5">
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2.5">
            {Object.entries(LEGALES).map(([id, { titulo }]) => (
              <Link key={id} to={`/legales#${id}`} className="flex items-center gap-1.5 transition hover:text-ambar">
                <Scale className="size-3.5 text-ambar" aria-hidden="true" /> {titulo}
              </Link>
            ))}
            <button type="button" onClick={() => setCreditos(true)} className="flex items-center gap-1.5 transition hover:text-ambar">
              <Camera className="size-3.5 text-ambar" aria-hidden="true" /> Créditos de fotos
            </button>
          </div>
          <p>© {new Date().getFullYear()} Rifas Solidarias. Proyecto académico de la UPDS.</p>
        </div>
      </div>

      <CreditosFotos open={creditos} onClose={() => setCreditos(false)} />
    </footer>
  );
}

function Rotulo({ icono: Icono, children }) {
  return (
    <h2 className="flex items-center justify-center gap-2 text-sm font-extrabold">
      <span className="flex size-8 items-center justify-center rounded-xl bg-ambar text-tinta">
        <Icono className="size-4" aria-hidden="true" />
      </span>
      {children}
    </h2>
  );
}
