import { AlertCircle, Inbox, RotateCcw } from 'lucide-react';
import { BrandMark } from './BrandLogo.jsx';
import { Button } from './Button.jsx';

export function Spinner({ size = 'md', className = '' }) {
  const lado = { sm: 'size-4 border-2', md: 'size-7 border-3', lg: 'size-10 border-4' }[size];
  return (
    <div
      role="status"
      aria-label="Cargando"
      className={`animate-spin rounded-full border-(--acento) border-t-transparent ${lado} ${className}`}
    />
  );
}

export function FullPageSpinner({ message = 'Cargando información…' }) {
  return (
    <div
      role="status"
      className="flex min-h-[45vh] flex-1 flex-col items-center justify-center gap-4 p-6 text-center"
    >
      <span className="relative flex size-20 items-center justify-center">
        <span className="absolute inset-0 animate-girar rounded-full border-3 border-dashed border-ambar [animation-duration:5s]" />
        <span className="absolute inset-2 animate-spin rounded-full border-3 border-transparent border-t-verde border-r-petroleo" />
        <BrandMark size="lg" />
      </span>
      <p className="text-sm font-bold text-tinta/70">{message}</p>
    </div>
  );
}

/** Aviso para listas sin contenido. */
export function EmptyState({
  icon: Icono = Inbox,
  title = 'Sin resultados',
  description,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-3xl border border-dashed border-(--acento)/50 bg-white px-6 py-9 text-center ${className}`}
    >
      <span className="mb-3 flex size-14 animate-flotar items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento) shadow-lg shadow-tinta/15">
        <Icono className="size-6" aria-hidden="true" />
      </span>
      <h3 className="text-base font-extrabold">{title}</h3>
      {description && <p className="mt-1 max-w-md text-sm text-tinta/70">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Aviso cuando una consulta falla, con opción de repetirla. */
export function ErrorState({
  title = 'No se pudo cargar la información',
  description = 'Revisa tu conexión e inténtalo otra vez.',
  onRetry,
}) {
  return (
    <EmptyState
      icon={AlertCircle}
      title={title}
      description={description}
      action={
        onRetry && (
          <Button size="sm" onClick={() => onRetry()}>
            <RotateCcw /> Reintentar
          </Button>
        )
      }
    />
  );
}
