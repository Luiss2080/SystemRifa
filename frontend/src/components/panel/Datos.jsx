/** Lista de datos con icono dentro de una ventana. Cada dato es `[icono, nombre, valor]`. */
export function Datos({ datos, className = 'sm:grid-cols-2 sm:[&>:last-child:nth-child(odd)]:col-span-2' }) {
  return (
    <dl className={`escalonado grid content-start gap-2.5 ${className}`}>
      {datos.map(([Icono, nombre, valor]) => (
        <div key={nombre} className="flex items-center gap-3 rounded-2xl bg-(--acento)/10 p-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento)">
            <Icono className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <dt className="text-xs text-tinta/70">{nombre}</dt>
            <dd className="text-sm font-extrabold wrap-anywhere">{valor}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

/** Números de ticket como boletos pequeños. Con `maximo` resume los que sobran. */
export function Numeros({ tickets = [], maximo = tickets.length, className = '' }) {
  if (tickets.length === 0) return <span className="text-xs text-tinta/60">Sin números</span>;
  const sobran = tickets.length - maximo;
  return (
    <span className={`flex flex-wrap gap-1 ${className}`}>
      {tickets.slice(0, maximo).map(({ numeroTicket }) => (
        <span
          key={numeroTicket}
          className="rounded-md bg-ambar/25 px-1.5 py-0.5 text-[11px] font-extrabold text-ambar-oscuro tabular-nums"
        >
          {numeroTicket}
        </span>
      ))}
      {sobran > 0 && <span className="px-1 text-[11px] font-bold text-tinta/65">+{sobran}</span>}
    </span>
  );
}
