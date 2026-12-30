export function CardGridSkeleton({ count = 6, className = 'sm:grid-cols-2 lg:grid-cols-3' }) {
  return (
    <div className={`grid gap-4 ${className}`} aria-busy="true" aria-label="Cargando contenido">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="animate-pulse overflow-hidden rounded-3xl border border-tinta/10 bg-white"
        >
          <div className="h-36 bg-(--acento)/20" />
          <div className="space-y-3 p-4">
            <div className="h-5 w-3/4 rounded-lg bg-tinta/10" />
            <div className="h-4 w-full rounded-lg bg-tinta/5" />
            <div className="h-10 w-full rounded-full bg-(--acento)/15" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div
      className="animate-pulse space-y-2 rounded-2xl border border-tinta/10 bg-white p-4"
      aria-busy="true"
      aria-label="Cargando registros"
    >
      <div className="h-10 rounded-xl bg-(--acento)/15" />
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-11 rounded-xl bg-nube" />
      ))}
    </div>
  );
}
