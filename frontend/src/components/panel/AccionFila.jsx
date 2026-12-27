const TONOS = {
  view: 'bg-petroleo/10 text-petroleo-oscuro ring-petroleo/25 hover:bg-petroleo hover:text-white',
  edit: 'bg-ambar/20 text-ambar-oscuro ring-ambar/50 hover:bg-ambar hover:text-tinta',
  amber: 'bg-ambar/20 text-ambar-oscuro ring-ambar/50 hover:bg-ambar hover:text-tinta',
  primary: 'bg-verde/15 text-verde-oscuro ring-verde/40 hover:bg-verde hover:text-tinta',
  danger: 'bg-rose-50 text-rose-700 ring-rose-200 hover:bg-rose-600 hover:text-white',
  neutral: 'bg-tinta/5 text-tinta/75 ring-tinta/15 hover:bg-tinta hover:text-white',
};

/** Botón de acción de una fila. Sin `label` queda solo el icono, con su nombre como ayuda. */
export function RowActionButton({
  icon: Icono,
  label,
  title,
  onClick,
  tone = 'neutral',
  disabled = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title || label}
      aria-label={title || label}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl text-xs font-bold whitespace-nowrap ring-1 transition duration-200 ring-inset hover:-translate-y-0.5 hover:shadow-md disabled:pointer-events-none disabled:opacity-35 ${label ? 'px-3' : 'w-9'} ${TONOS[tone] || TONOS.neutral}`}
    >
      {Icono && <Icono className="size-4 shrink-0" aria-hidden="true" />}
      {label}
    </button>
  );
}

/** Agrupa las acciones de una fila, centradas. */
export function RowActions({ children }) {
  return <div className="flex items-center justify-center gap-1.5">{children}</div>;
}
