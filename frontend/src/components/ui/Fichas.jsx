/** Pestañas en forma de pastilla. Con flechas del teclado se pasa de una a otra. */
export function Fichas({ etiqueta, fichas, activa, onChange, className = '' }) {
  function alPulsarTecla(e) {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const actual = fichas.findIndex(({ id }) => id === activa);
    const siguiente = (actual + paso + fichas.length) % fichas.length;
    onChange(fichas[siguiente].id);
    e.currentTarget.children[siguiente].focus();
  }

  return (
    <div
      role="tablist"
      aria-label={etiqueta}
      onKeyDown={alPulsarTecla}
      className={`mx-auto flex w-fit max-w-full gap-1 overflow-x-auto rounded-full border max-sm:flex-wrap max-sm:justify-center max-sm:rounded-3xl border-tinta/10 bg-white p-1.5 shadow-lg shadow-tinta/10 [scrollbar-width:none] ${className}`}
    >
      {fichas.map(({ id, texto, icon: Icono, cantidad }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={id === activa}
          tabIndex={id === activa ? 0 : -1}
          onClick={() => onChange(id)}
          className="flex h-10 shrink-0 items-center gap-2 rounded-full px-3.5 text-[0.8rem] max-sm:h-9 max-sm:gap-1.5 max-sm:px-3 max-sm:text-xs font-bold whitespace-nowrap text-tinta/70 transition duration-300 hover:text-(--acento-texto) aria-selected:bg-(--acento) aria-selected:text-(--sobre-acento) aria-selected:shadow-md aria-selected:shadow-tinta/20 sm:px-5 sm:text-sm"
        >
          {Icono && <Icono className="size-4 max-sm:hidden" aria-hidden="true" />}
          {texto}
          {cantidad !== undefined && (
            <span className="rounded-full bg-current/15 px-1.5 text-[11px] tabular-nums">
              {cantidad}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
