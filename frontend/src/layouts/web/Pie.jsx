import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronRight, Clock, Mail, MapPin, ShieldCheck, Ticket } from 'lucide-react';
import { LogoWhatsApp } from '../../components/asistente/LogoWhatsApp.jsx';
import { Chispas, Franja } from '../../components/ui/Adornos.jsx';
import { BrandLogo } from '../../components/ui/BrandLogo.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { CONTACTO, enlaceWhatsApp } from '../../datos/contacto.js';
import { LEGALES } from '../../datos/legales.js';
import { MENU_WEB } from '../../datos/menuWeb.js';
import { CreditosFotos } from './CreditosFotos.jsx';

export function Pie() {
  const [legal, setLegal] = useState(null);
  const [creditos, setCreditos] = useState(false);
  const texto = LEGALES[legal];

  return (
    <footer className="noche relative isolate overflow-hidden">
      <Franja />
      <Chispas />
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-5 gap-y-7 px-4 py-9 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1.25fr] lg:gap-0 lg:divide-x lg:divide-white/15 lg:px-8">
        <div className="max-lg:col-span-2 lg:pr-6">
          <BrandLogo dark size="lg" />
          <p className="mt-3 text-sm text-white/80">
            Rifas para apoyar causas reales, con pagos verificados y resultados públicos.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button to="/explorar" variant="amber" size="sm">
              <Ticket /> Ver rifas
            </Button>
            <Button href={enlaceWhatsApp()} target="_blank" rel="noreferrer" variant="vidrio" size="sm">
              <LogoWhatsApp /> WhatsApp
            </Button>
          </div>
        </div>

        {MENU_WEB.map(({ id, texto: titulo, icono: Icono, acento, enlaces }) => (
          <nav key={id} aria-label={titulo} className={`lg:px-6 ${acento}`}>
            <h2 className="flex items-center gap-2 text-sm font-extrabold">
              <span className="flex size-7 items-center justify-center rounded-lg bg-(--acento) text-(--sobre-acento)">
                <Icono className="size-4" aria-hidden="true" />
              </span>
              {titulo}
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {enlaces.map(({ to, texto: nombre }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="group flex items-center gap-1 text-white/80 transition hover:translate-x-1 hover:text-ambar"
                  >
                    <ChevronRight className="size-3.5 text-ambar" aria-hidden="true" />
                    {nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <address className="min-w-0 not-italic lg:pl-6">
          <h2 className="text-sm font-extrabold">Contacto</h2>
          <ul className="mt-3 space-y-2.5 text-sm text-white/80">
            <Dato icono={MapPin}>{CONTACTO.ciudad}</Dato>
            <Dato icono={Mail}>
              <a href={`mailto:${CONTACTO.correo}`} className="break-all hover:text-ambar">
                {CONTACTO.correo}
              </a>
            </Dato>
            <Dato icono={LogoWhatsApp}>
              <a href={enlaceWhatsApp()} target="_blank" rel="noreferrer" className="hover:text-ambar">
                {CONTACTO.telefono}
              </a>
            </Dato>
            <Dato icono={Clock}>{CONTACTO.horario}</Dato>
          </ul>
        </address>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-white/75 max-sm:justify-center lg:px-8">
          <p>© {new Date().getFullYear()} Rifas Solidarias. Proyecto académico de la UPDS.</p>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2">
            {Object.entries(LEGALES).map(([id, { titulo }]) => (
              <button
                key={id}
                type="button"
                onClick={() => setLegal(id)}
                className="transition hover:text-ambar"
              >
                {titulo}
              </button>
            ))}
            <button type="button" onClick={() => setCreditos(true)} className="transition hover:text-ambar">
              Créditos de fotos
            </button>
          </div>
        </div>
      </div>

      <CreditosFotos open={creditos} onClose={() => setCreditos(false)} />

      <Modal
        open={Boolean(texto)}
        onClose={() => setLegal(null)}
        title={texto?.titulo}
        description={texto?.resumen}
        icon={ShieldCheck}
        maxWidth="max-w-lg"
        footer={
          <Button size="sm" onClick={() => setLegal(null)}>
            <Check /> Entendido
          </Button>
        }
      >
        <ul className="escalonado space-y-2.5">
          {texto?.puntos.map((punto) => (
            <li key={punto} className="flex gap-3 rounded-2xl bg-petroleo/8 p-3 text-sm">
              <Check className="mt-0.5 size-4 shrink-0 text-verde-oscuro" aria-hidden="true" />
              {punto}
            </li>
          ))}
        </ul>
      </Modal>
    </footer>
  );
}

function Dato({ icono: Icono, children }) {
  return (
    <li className="flex gap-2.5">
      <Icono className="mt-0.5 size-4 shrink-0 text-ambar" aria-hidden="true" />
      <span>{children}</span>
    </li>
  );
}
