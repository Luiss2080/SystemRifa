/** Encendido o apagado, con el color de acento cuando está encendido. */
export function Interruptor({ activo, onChange, etiqueta, disabled = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={activo}
      aria-label={etiqueta}
      title={etiqueta}
      disabled={disabled}
      onClick={() => onChange(!activo)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${activo ? 'bg-verde' : 'bg-tinta/25'}`}
    >
      <span
        className={`size-4.5 rounded-full bg-white shadow-md transition-transform duration-300 ${activo ? 'translate-x-5.5' : 'translate-x-1'}`}
      />
    </button>
  );
}
