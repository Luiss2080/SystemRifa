import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

const TIPOS = {
  success: { icono: CheckCircle2, color: 'bg-verde text-tinta', barra: 'bg-verde' },
  error: { icono: AlertCircle, color: 'bg-rose-600 text-white', barra: 'bg-rose-600' },
  warning: { icono: AlertTriangle, color: 'bg-ambar text-tinta', barra: 'bg-ambar' },
  info: { icono: Info, color: 'bg-petroleo text-white', barra: 'bg-petroleo' },
};

let siguienteId = 0;

export function ToastProvider({ children }) {
  const [avisos, setAvisos] = useState([]);

  const quitar = useCallback((id) => {
    setAvisos((lista) => lista.filter((a) => a.id !== id));
  }, []);

  const toast = useMemo(() => {
    const mostrar = (tipo, duracion) => (titulo, texto, ms = duracion) => {
      siguienteId += 1;
      setAvisos((lista) => [...lista.slice(-3), { id: siguienteId, tipo, titulo, texto, ms }]);
    };
    return {
      success: mostrar('success', 4500),
      confirm: mostrar('success', 4500),
      error: mostrar('error', 6500),
      warning: mostrar('warning', 5500),
      info: mostrar('info', 4500),
    };
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed top-20 right-4 z-[100] flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
        aria-live="polite"
      >
        {avisos.map(({ id, tipo, titulo, texto, ms }) => {
          const { icono: Icono, color, barra } = TIPOS[tipo];
          return (
            <div
              key={id}
              role={tipo === 'error' ? 'alert' : 'status'}
              className="group pointer-events-auto relative animate-asomar overflow-hidden rounded-2xl border border-tinta/10 bg-white shadow-2xl shadow-tinta/20"
            >
              <div className="flex items-start gap-3 p-3.5">
                <span
                  className={`flex size-10 shrink-0 animate-brotar items-center justify-center rounded-xl ${color}`}
                >
                  <Icono className="size-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-sm leading-snug font-extrabold">{titulo}</p>
                  {texto && <p className="mt-0.5 text-xs leading-relaxed text-tinta/70">{texto}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => quitar(id)}
                  className="flex size-7 shrink-0 items-center justify-center rounded-full text-tinta/50 transition hover:bg-tinta/5 hover:text-tinta"
                  aria-label="Cerrar aviso"
                >
                  <X className="size-4" />
                </button>
              </div>
              <span
                aria-hidden="true"
                onAnimationEnd={() => quitar(id)}
                className={`block h-1 origin-left animate-agotar group-hover:[animation-play-state:paused] ${barra}`}
                style={{ animationDuration: `${ms}ms` }}
              />
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}
