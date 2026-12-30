/** Cambia entre formas de ver la misma lista. `vistas` es `[{ id, texto, icon }]`. */
export function CambioVista({ vistas, activa, onChange }) {
  return (
    <div
      role="group"
      aria-label="Forma de ver la lista"
      className="flex h-11 shrink-0 gap-1 rounded-xl border border-tinta/15 bg-white p-1"
    >
      {vistas.map(({ id, texto, icon: Icono }) => (
        <button
          key={id}
          type="button"
          aria-pressed={id === activa}
          onClick={() => onChange(id)}
          className="flex items-center gap-1.5 rounded-lg px-3 text-xs font-bold text-tinta/70 transition duration-300 hover:text-(--acento-texto) aria-pressed:bg-(--acento) aria-pressed:text-(--sobre-acento) aria-pressed:shadow-md"
        >
          <Icono className="size-4" aria-hidden="true" />
          {texto}
        </button>
      ))}
    </div>
  );
}
