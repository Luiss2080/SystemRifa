/** Barra de avance hacia una meta, con su porcentaje. */
export function Avance({ porcentaje }) {
  if (porcentaje === null || porcentaje === undefined) {
    return <span className="text-xs text-tinta/60">Sin meta</span>;
  }
  const valor = Number(porcentaje) || 0;
  return (
    <span className="mx-auto flex w-36 items-center gap-2">
      <span className="h-2 flex-1 overflow-hidden rounded-full bg-tinta/10">
        <span
          className="block h-full animate-avance rounded-full bg-verde"
          style={{ width: `${Math.min(100, valor)}%` }}
        />
      </span>
      <strong className="w-11 text-right text-xs tabular-nums">
        {valor.toLocaleString('es-BO', { maximumFractionDigits: 1 })}%
      </strong>
    </span>
  );
}
