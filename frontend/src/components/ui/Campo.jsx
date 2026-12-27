/** Aspecto común de los controles de formulario. */
// eslint-disable-next-line react-refresh/only-export-components
export function estiloCampo(error) {
  return `w-full rounded-xl border bg-white text-sm text-tinta shadow-xs transition placeholder:text-tinta/45 focus:ring-4 focus:outline-none disabled:cursor-not-allowed disabled:bg-tinta/5 disabled:text-tinta/60 ${
    error
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15'
      : 'border-tinta/15 hover:border-tinta/30 focus:border-(--acento) focus:ring-(--acento)/15'
  }`;
}

/** Etiqueta, control y mensaje de error o ayuda. */
export function Campo({ id, label, labelRight, error, ayuda, required, className = '', children }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {(label || labelRight) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={id} className="text-[13px] font-bold text-tinta/85">
              {label}
              {required && <span className="ml-0.5 text-rose-600">*</span>}
            </label>
          )}
          {labelRight}
        </div>
      )}
      {children}
      {(error || ayuda) && (
        <p className={`text-xs ${error ? 'font-semibold text-rose-700' : 'text-tinta/65'}`}>
          {error || ayuda}
        </p>
      )}
    </div>
  );
}
