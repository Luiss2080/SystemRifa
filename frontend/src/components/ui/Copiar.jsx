import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/** Copia un valor al portapapeles. Con `texto` es un botón ancho; sin él, solo el icono. */
export function Copiar({ valor, texto, className = '' }) {
  const [copiado, setCopiado] = useState(false);
  const Icono = copiado ? Check : Copy;
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(valor);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 1800);
      }}
      aria-label={copiado ? 'Copiado' : `Copiar ${valor}`}
      className={`flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-(--acento)/20 text-xs font-extrabold text-(--acento-texto) transition hover:scale-105 ${texto ? 'px-3.5' : 'w-9'} ${className}`}
    >
      <Icono key={copiado} className="size-4 animate-brotar" aria-hidden="true" />
      {texto && (copiado ? 'Copiado' : texto)}
    </button>
  );
}
