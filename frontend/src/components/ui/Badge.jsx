const COLORES = {
  emerald: 'bg-verde/15 text-verde-oscuro ring-verde/40',
  teal: 'bg-petroleo/10 text-petroleo-oscuro ring-petroleo/30',
  amber: 'bg-ambar/20 text-ambar-oscuro ring-ambar/50',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200',
  slate: 'bg-tinta/5 text-tinta/75 ring-tinta/15',
};

const ALIAS = { sky: 'teal', indigo: 'teal' };

/** Color y texto de cada estado del sistema. */
const ESTADOS = {
  ACTIVA: ['emerald', 'Activa'],
  EXTENDIDA: ['amber', 'Extendida'],
  FINALIZADA: ['teal', 'Finalizada'],
  APROBADA: ['emerald', 'Aprobada'],
  REVISION: ['amber', 'En revisión'],
  ESPERANDO_PAGO: ['teal', 'Esperando pago'],
  PAGO_CONFIRMADO: ['emerald', 'Pago confirmado'],
  RECHAZADA: ['rose', 'Rechazada'],
  RECHAZADO: ['rose', 'Rechazado'],
  CONFIRMADO: ['emerald', 'Confirmado'],
  PENDIENTE: ['amber', 'Pendiente'],
  DISPONIBLE: ['emerald', 'Disponible'],
  RESERVADO: ['amber', 'Reservado'],
  VENDIDO: ['teal', 'Vendido'],
  ANULADO: ['slate', 'Anulado'],
  PUBLICADO: ['emerald', 'Publicado'],
  OCULTO: ['slate', 'Oculto'],
  NUEVA: ['amber', 'Nueva'],
  EN_PROCESO: ['teal', 'En proceso'],
  RESUELTA: ['emerald', 'Resuelta'],
};

/** Nombre legible de un estado, por ejemplo para un archivo exportado. */
// eslint-disable-next-line react-refresh/only-export-components
export const textoEstado = (estado) => ESTADOS[estado]?.[1] ?? estado;

/** Insignia de estado. Sin contenido propio escribe el nombre legible del estado. */
export function Badge({ children, color, estado, className = '' }) {
  const [colorEstado, texto] = ESTADOS[estado] || [];
  const elegido = color || colorEstado || 'slate';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold whitespace-nowrap ring-1 ring-inset ${COLORES[ALIAS[elegido] || elegido] || COLORES.slate} ${className}`}
    >
      {estado && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children || texto || estado}
    </span>
  );
}
