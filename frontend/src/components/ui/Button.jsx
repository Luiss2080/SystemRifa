import { Link } from 'react-router-dom';

const VARIANTES = {
  primary: 'bg-(--acento) text-(--sobre-acento) shadow-lg shadow-tinta/15 hover:brightness-110',
  secondary:
    'border border-tinta/15 bg-white text-tinta hover:border-(--acento) hover:text-(--acento-texto)',
  /** Sobre bloques de color o fondos oscuros. */
  claro: 'bg-white text-tinta shadow-lg shadow-tinta/15 hover:bg-tinta hover:text-white',
  vidrio: 'border border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20',
  amber: 'bg-ambar text-tinta shadow-lg shadow-tinta/15 hover:brightness-110',
  danger: 'bg-rose-600 text-white shadow-lg shadow-rose-900/15 hover:bg-rose-700',
  ghost: 'text-tinta/70 hover:bg-tinta/5 hover:text-tinta',
};

const TAMANOS = {
  sm: 'h-9 px-4 text-xs',
  md: 'h-10 px-5 text-sm',
  lg: 'h-12 px-7 text-base',
};

/** Botón único del sistema. Con `to` navega dentro de la web y con `href` sale de ella. */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  type = 'button',
  className = '',
  to,
  href,
  ...props
}) {
  const clases = `group/boton relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-full font-bold whitespace-nowrap transition duration-300 hover:-translate-y-0.5 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-55 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:transition-transform [&>svg]:duration-300 hover:[&>svg]:scale-110 ${VARIANTES[variant] || VARIANTES.primary} ${TAMANOS[size] || TAMANOS.md} ${className}`;

  const contenido = (
    <>
      {loading && (
        <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full bg-linear-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover/boton:translate-x-full"
      />
    </>
  );

  if (to) {
    return (
      <Link to={to} className={clases} {...props}>
        {contenido}
      </Link>
    );
  }
  if (href) {
    return (
      <a href={href} className={clases} {...props}>
        {contenido}
      </a>
    );
  }
  return (
    <button type={type} disabled={disabled || loading} className={clases} {...props}>
      {contenido}
    </button>
  );
}
