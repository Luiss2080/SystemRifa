import { useEffect, useId, useRef } from 'react';
import { AlertTriangle, ShieldCheck, Sparkles, X } from 'lucide-react';
import { Button } from './Button.jsx';

const TONOS = {
  emerald: { cabecera: 'bg-petroleo text-white', icono: 'bg-white text-petroleo' },
  verde: { cabecera: 'bg-verde text-tinta', icono: 'bg-white text-verde-oscuro' },
  amber: { cabecera: 'bg-ambar text-tinta', icono: 'bg-white text-ambar-oscuro' },
  danger: { cabecera: 'bg-rose-600 text-white', icono: 'bg-white text-rose-600' },
  slate: { cabecera: 'bg-tinta text-white', icono: 'bg-white text-tinta' },
};

/** Ventana modal: el <dialog> nativo retiene el foco y se cierra con Escape o pulsando fuera. */
export function Modal({ open, ...props }) {
  return open ? <Ventana {...props} /> : null;
}

function Ventana({
  onClose,
  title,
  description,
  badge,
  icon: Icono = Sparkles,
  tone = 'emerald',
  children,
  footer,
  maxWidth = 'max-w-3xl sm:max-w-4xl',
  closeOnBackdrop = true,
}) {
  const dialogo = useRef(null);
  const tituloId = useId();
  const tono = TONOS[tone] || TONOS.emerald;

  useEffect(() => {
    const nodo = dialogo.current;
    if (!nodo.open) nodo.showModal();
    const anterior = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = anterior;
      nodo.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogo}
      aria-labelledby={tituloId}
      onCancel={(e) => {
        e.preventDefault();
        // React también avisa a la ventana de atrás cuando se cierra una abierta encima.
        if (closeOnBackdrop && e.target === dialogo.current) onClose?.();
      }}
      onMouseDown={(e) => {
        if (closeOnBackdrop && e.target === dialogo.current) onClose?.();
      }}
      className={`m-auto w-[calc(100%-1.5rem)] animate-abrir overflow-hidden rounded-3xl bg-white p-0 text-tinta shadow-2xl backdrop:bg-tinta/60 backdrop:backdrop-blur-sm ${maxWidth}`}
    >
      <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
        <header className={`flex items-center gap-3 px-5 py-3.5 sm:px-6 ${tono.cabecera}`}>
          <span
            className={`flex size-11 shrink-0 animate-brotar items-center justify-center rounded-2xl shadow-lg shadow-tinta/15 ${tono.icono}`}
          >
            <Icono className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            {badge && (
              <p className="text-[10px] font-extrabold tracking-widest uppercase opacity-85">
                {badge}
              </p>
            )}
            <h3 id={tituloId} className="text-base leading-tight font-extrabold sm:text-lg">
              {title}
            </h3>
            {description && <p className="mt-0.5 text-xs opacity-90">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-current/25 transition duration-300 hover:rotate-90 hover:bg-white/25"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4 sm:px-6">
          {children}
        </div>

        {footer && (
          <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-tinta/10 bg-nube px-5 py-3 sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}

export function ConfirmModal({
  open,
  onClose,
  onConfirm,
  title = 'Confirmar acción',
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  variant = 'danger',
  maxWidth = 'max-w-lg',
  loading = false,
  disabled = false,
  badge = 'Confirmación',
  children,
}) {
  const peligro = variant === 'danger';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      badge={badge}
      icon={peligro ? AlertTriangle : ShieldCheck}
      tone={peligro ? 'danger' : 'emerald'}
      maxWidth={maxWidth}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} size="sm" onClick={onConfirm} loading={loading} disabled={disabled}>
            {confirmText}
          </Button>
        </>
      }
    >
      {message && <div className="text-sm leading-relaxed text-tinta/80">{message}</div>}
      {children}
    </Modal>
  );
}
