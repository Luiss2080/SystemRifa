import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { marcarTodasNotificacionesLeidas } from '../../features/rifas/publicApi.js';
import { useCierre } from '../../hooks/useCierre.js';
import { formatearFecha, montosLegibles } from '../../utils/format.js';

/** Campana con los últimos avisos. */
export function Avisos({ cantidad, avisos }) {
  const [abierto, setAbierto] = useState(false);
  const cerrar = useCallback(() => setAbierto(false), []);
  const ref = useCierre(abierto, cerrar);
  const cliente = useQueryClient();
  const marcar = useMutation({
    mutationFn: marcarTodasNotificacionesLeidas,
    onSuccess: () => {
      cliente.invalidateQueries({ queryKey: ['notificaciones-badge'] });
      cliente.invalidateQueries({ queryKey: ['mis-notificaciones'] });
    },
  });

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-expanded={abierto}
        aria-label={`Avisos: ${cantidad} sin leer`}
        className="relative flex size-9 items-center justify-center rounded-full border border-tinta/10 bg-white text-tinta/75 transition hover:border-petroleo/50 hover:text-petroleo"
      >
        <Bell className="size-4" aria-hidden="true" />
        {cantidad > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5 animate-latido items-center justify-center rounded-full bg-ambar px-1 text-[10px] font-extrabold text-tinta [--latido:var(--color-ambar)]">
            {cantidad > 9 ? '9+' : cantidad}
          </span>
        )}
      </button>
      {abierto && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] origin-top-right animate-abrir overflow-hidden rounded-2xl border border-tinta/10 bg-white shadow-2xl shadow-tinta/20 max-sm:-right-12">
          <div className="flex items-center justify-between bg-petroleo px-4 py-3 text-white">
            <p className="text-sm font-extrabold">Avisos</p>
            {cantidad > 0 && (
              <button
                type="button"
                onClick={() => marcar.mutate()}
                className="flex items-center gap-1 text-xs font-bold hover:text-ambar"
              >
                <CheckCheck className="size-3.5" aria-hidden="true" /> Marcar leídos
              </button>
            )}
          </div>
          <ul className="max-h-80 divide-y divide-tinta/10 overflow-y-auto">
            {avisos.map(({ notificacionId, titulo, mensaje, leida, fechaCreacion }) => (
              <li key={notificacionId} className={`px-4 py-2.5 ${leida ? '' : 'bg-ambar/10'}`}>
                <p className="text-sm font-bold">{titulo}</p>
                <p className="line-clamp-2 text-xs text-tinta/70">{montosLegibles(mensaje)}</p>
                <p className="mt-0.5 text-[11px] text-tinta/60">{formatearFecha(fechaCreacion)}</p>
              </li>
            ))}
            {avisos.length === 0 && (
              <li className="px-4 py-7 text-center text-sm text-tinta/65">Estás al día.</li>
            )}
          </ul>
          <Link
            to="/notificaciones"
            onClick={cerrar}
            className="block border-t border-tinta/10 bg-nube py-2.5 text-center text-xs font-bold text-petroleo-oscuro transition hover:bg-petroleo hover:text-white"
          >
            Ver todos los avisos
          </Link>
        </div>
      )}
    </div>
  );
}
