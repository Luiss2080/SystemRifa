import { Etiqueta } from './Etiqueta.jsx';

/** Encabezado único de todas las secciones: etiqueta, título con la parte clave en bloque de color y texto. */
export function Titulo({
  titulo,
  resalte,
  texto,
  etiqueta,
  icon,
  nivel: Nivel = 'h2',
  oscuro = false,
  className = '',
  children,
}) {
  return (
    <div className={`revelar mx-auto max-w-3xl text-center ${className}`}>
      {etiqueta && (
        <Etiqueta icon={icon} oscura={oscuro} className="mb-4">
          {etiqueta}
        </Etiqueta>
      )}
      <Nivel className="font-titulo text-3xl leading-[1.12] font-extrabold tracking-tight text-balance uppercase sm:text-4xl lg:text-[2.75rem]">
        {titulo}{' '}
        {resalte && (
          <span className="trazo inline-block -rotate-1 rounded-xl bg-(--acento) px-3 py-1 text-(--sobre-acento) shadow-lg shadow-tinta/10">
            {resalte}
          </span>
        )}
      </Nivel>
      {texto && (
        <p
          className={`mx-auto mt-4 max-w-2xl text-pretty sm:text-lg ${oscuro ? 'text-white/80' : 'text-tinta/70'}`}
        >
          {texto}
        </p>
      )}
      {children && (
        <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>
      )}
    </div>
  );
}
