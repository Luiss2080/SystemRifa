/** Antetítulo de sección en forma de pastilla. `oscura` es para fondos de color noche. */
export function Etiqueta({ children, icon: Icono, oscura = false, className = '' }) {
  return (
    <p
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] font-extrabold tracking-[0.14em] uppercase ${
        oscura
          ? 'border-white/25 bg-white/10 text-white backdrop-blur-sm'
          : 'border-(--acento) bg-white text-(--acento-texto)'
      } ${className}`}
    >
      {Icono ? (
        <Icono className={`size-4 ${oscura ? 'text-ambar' : ''}`} aria-hidden="true" />
      ) : (
        <span className="size-2 rounded-full bg-(--acento)" aria-hidden="true" />
      )}
      {children}
    </p>
  );
}
