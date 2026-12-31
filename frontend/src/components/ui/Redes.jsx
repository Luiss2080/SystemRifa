import { REDES } from '../../datos/redes.js';
import { useAjustes } from '../../hooks/useAjustes.js';

/** Logotipo real de una red, en el color del texto. `red` es un elemento de `REDES`. */
export function LogoRed({ red, className = 'size-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={red.trazo} />
    </svg>
  );
}

const TAMANOS = {
  xs: ['size-7', 'size-3.5'],
  sm: ['size-8', 'size-4'],
  md: ['size-11', 'size-5'],
};

/**
 * Las cinco redes con el color de cada marca. Las que no tienen perfil guardado en Ajustes
 * abren la red y se rotulan de ejemplo; `nota` escribe ese aviso debajo.
 */
export function Redes({ tamano = 'md', nota = false, className = '', children }) {
  const { contacto, enlaceWhatsApp } = useAjustes();
  const [caja, logo] = TAMANOS[tamano];
  const hayEjemplos = REDES.some(({ id, portada }) => portada && !contacto[id]);

  return (
    <div className={className}>
      <ul aria-label="Redes sociales" className="flex flex-wrap items-center justify-center gap-2">
        {REDES.map((red) => {
          const { id, nombre, fondo, portada } = red;
          const propio = portada ? contacto[id] : enlaceWhatsApp();
          const rotulo = propio ? nombre : `${nombre} (perfil de ejemplo)`;
          return (
            <li key={id}>
              <a
                href={propio || portada}
                target="_blank"
                rel="noreferrer"
                aria-label={rotulo}
                title={rotulo}
                className={`flex items-center justify-center rounded-full text-white ring-1 ring-white/35 transition duration-300 hover:-translate-y-1 hover:scale-110 hover:-rotate-6 hover:shadow-lg ${caja} ${fondo}`}
              >
                <LogoRed red={red} className={logo} />
              </a>
            </li>
          );
        })}
        {children}
      </ul>
      {nota && hayEjemplos && (
        <p className="mt-2 text-center text-[11px] opacity-75">Perfiles de ejemplo, por confirmar</p>
      )}
    </div>
  );
}
