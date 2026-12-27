/** Barra de avance: números vendidos y reservados sobre el total. */
export function AvanceVenta({ conteos, total, className = '' }) {
  const { VENDIDO = 0, RESERVADO = 0 } = conteos ?? {};
  const parte = (n) => (n / Math.max(1, total)) * 100;
  return (
    <div className={className}>
      <div className="flex justify-between gap-3 text-xs">
        <span>
          <strong className="tabular-nums">{VENDIDO}</strong> de {total}
        </span>
        <strong className="tabular-nums">{Math.round(parte(VENDIDO))}%</strong>
      </div>
      <div className="mt-1 flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-tinta/10">
        <span
          className="origin-left animate-avance rounded-full bg-verde [animation-duration:900ms]"
          style={{ width: `${parte(VENDIDO)}%` }}
        />
        <span
          className="origin-left animate-avance rounded-full bg-ambar [animation-delay:500ms] [animation-duration:600ms]"
          style={{ width: `${parte(RESERVADO)}%` }}
        />
      </div>
    </div>
  );
}
