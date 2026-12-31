import { useEffect, useId, useRef } from 'react';
import { AlertTriangle, History, Info, ShieldCheck, Sparkles, Undo2, X } from 'lucide-react';
import { Button } from './Button.jsx';

const TONOS = {
  emerald: { lado: 'from-teal-600 to-petroleo-oscuro text-white', icono: 'text-petroleo', acento: 'acento-petroleo' },
  verde: { lado: 'from-emerald-400 to-verde text-tinta', icono: 'text-verde-oscuro', acento: 'acento-verde' },
  amber: { lado: 'from-amber-300 to-ambar text-tinta', icono: 'text-ambar-oscuro', acento: 'acento-ambar' },
  danger: { lado: 'from-rose-600 to-rose-800 text-white', icono: 'text-rose-600', acento: 'acento-petroleo' },
  slate: { lado: 'from-petroleo to-tinta text-white', icono: 'text-tinta', acento: 'acento-petroleo' },
};

/** Las ventanas llevan dos columnas: el ancho pedido se lleva al que las deja respirar. */
const ANCHOS = {
  'max-w-md': 'max-w-3xl',
  'max-w-lg': 'max-w-3xl',
  'max-w-xl': 'max-w-3xl',
  'max-w-2xl': 'max-w-4xl',
  'max-w-3xl': 'max-w-4xl',
  'max-w-4xl': 'max-w-5xl',
};

/**
 * Ventana de dos columnas: a un lado el panel de color con el icono y los datos del registro
 * (`datos` es `[[icono, nombre, valor]]` y `lado` admite otra pieza); al otro, el contenido.
 * El <dialog> nativo retiene el foco; Escape y pulsar fuera cierran solo la ventana de encima.
 */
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
  datos = [],
  lado,
  maxWidth = 'max-w-4xl',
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
      className={`m-auto w-[calc(100%-1.5rem)] animate-abrir overflow-hidden rounded-3xl bg-white p-0 text-tinta shadow-2xl backdrop:bg-tinta/65 backdrop:backdrop-blur-sm ${ANCHOS[maxWidth] ?? maxWidth}`}
    >
      <div className="relative grid max-h-[calc(100dvh-2rem)] max-md:grid-rows-[auto_minmax(0,1fr)] md:min-h-96 md:grid-cols-[minmax(15rem,0.62fr)_minmax(0,1.38fr)]">
        <header
          className={`relative isolate flex flex-col items-center justify-center gap-3 overflow-y-auto bg-linear-to-br px-5 py-4 text-center [scrollbar-width:none] max-md:max-h-[48dvh] md:px-6 md:py-8 ${tono.lado}`}
        >
          <span className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <Icono className="absolute -bottom-10 -left-10 size-52 rotate-12 opacity-10 max-md:hidden" strokeWidth={1.2} />
            <span className="absolute -top-14 -right-14 size-40 rounded-full border-[1.4rem] border-white/15" />
          </span>
          <div className="flex flex-col items-center gap-2.5">
            <span
              className={`flex size-16 shrink-0 animate-brotar items-center justify-center rounded-2xl bg-white shadow-xl shadow-tinta/20 max-md:size-11 ${tono.icono}`}
            >
              <Icono className="size-8 max-md:size-5" aria-hidden="true" />
            </span>
            <div>
              {badge && (
                <p className="text-[11px] font-extrabold tracking-widest uppercase opacity-90">{badge}</p>
              )}
              <h3 id={tituloId} className="text-xl leading-tight font-extrabold text-balance wrap-anywhere max-md:px-8 max-md:text-lg">
                {title}
              </h3>
              {description && <p className="mt-1.5 text-sm leading-snug text-balance">{description}</p>}
            </div>
          </div>
          {datos.length > 0 && <DatosLado datos={datos} />}
          {lado}
        </header>

        <div className={`flex min-h-0 min-w-0 flex-col ${tono.acento}`}>
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain p-5 sm:p-6 md:pt-14">
            <div className="my-auto w-full">{children}</div>
          </div>
          {footer && (
            <footer className="flex flex-wrap items-center justify-center gap-2.5 border-t border-tinta/10 bg-nube px-5 py-3.5">
              {footer}
            </footer>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full bg-white text-tinta shadow-md ring-1 ring-tinta/15 transition duration-300 hover:rotate-90 hover:bg-tinta hover:text-white"
        >
          <X className="size-4" />
        </button>
      </div>
    </dialog>
  );
}

/** Datos del registro sobre el panel de color. En el celular van en dos columnas. */
function DatosLado({ datos }) {
  return (
    <dl className="w-full space-y-1.5 max-md:grid max-md:grid-cols-2 max-md:gap-1.5 max-md:space-y-0">
      {datos.map(([Icono, nombre, valor]) => (
        <div
          key={nombre}
          className="flex items-center gap-2.5 rounded-2xl border border-current/15 bg-white/15 px-3 py-2 text-left max-md:gap-2 max-md:px-2 max-md:last:odd:col-span-2 max-md:last:odd:justify-center"
        >
          <Icono className="size-4 shrink-0" aria-hidden="true" />
          <span className="min-w-0">
            <dt className="text-[11px] leading-tight font-semibold opacity-90">{nombre}</dt>
            <dd className="text-sm leading-tight font-extrabold wrap-anywhere max-md:text-xs max-md:tracking-tight">{valor}</dd>
          </span>
        </div>
      ))}
    </dl>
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
  icon,
  datos,
  children,
}) {
  const peligro = variant === 'danger';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      badge={badge}
      icon={icon ?? (peligro ? AlertTriangle : ShieldCheck)}
      datos={datos}
      tone={peligro ? 'danger' : 'emerald'}
      maxWidth={maxWidth}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            {cancelText}
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading} disabled={disabled}>
            {confirmText}
          </Button>
        </>
      }
    >
      {message && (
        <div
          className={`flex items-center gap-3.5 rounded-2xl p-4 text-sm leading-relaxed text-tinta/85 ${peligro ? 'bg-rose-50' : 'bg-(--acento)/12'}`}
        >
          <span
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl text-white ${peligro ? 'bg-rose-600' : 'bg-petroleo'}`}
          >
            {peligro ? <AlertTriangle className="size-5" aria-hidden="true" /> : <Info className="size-5" aria-hidden="true" />}
          </span>
          <span>{message}</span>
        </div>
      )}
      {children}
      <ul className="mt-3 grid gap-2.5 text-xs font-semibold text-tinta/75 sm:grid-cols-2">
        <li className="flex items-center gap-2 rounded-xl bg-nube px-3 py-2.5">
          <History className="size-4 shrink-0 text-petroleo" aria-hidden="true" /> Revisa los datos antes de seguir
        </li>
        <li className="flex items-center gap-2 rounded-xl bg-nube px-3 py-2.5">
          <Undo2 className="size-4 shrink-0 text-petroleo" aria-hidden="true" /> Con «{cancelText}» nada cambia
        </li>
      </ul>
    </Modal>
  );
}
