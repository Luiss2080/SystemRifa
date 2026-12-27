import { useState } from 'react';
import { ListChecks, SearchX } from 'lucide-react';
import { EmptyState } from './Feedback.jsx';
import { PaginationCard } from './Paginacion.jsx';
import { TableSkeleton } from './Skeleton.jsx';

/**
 * Tabla con encabezados centrados con icono. Cada columna es `{ key, label, icon, render }`.
 * Pagina en el servidor con `onPageChange` o aquí mismo con `clientPageSize`.
 */
export function DataTable({
  title,
  subtitle,
  icon: Icono = ListChecks,
  actions,
  columns = [],
  data = [],
  loading = false,
  emptyTitle = 'No hay registros',
  emptyDescription,
  page = 1,
  totalPages = 1,
  total = 0,
  onPageChange,
  pageSize = 15,
  clientPageSize = 0,
  itemLabel = 'registros',
  rowKey = 'id',
}) {
  const [paginaLocal, setPaginaLocal] = useState(1);

  if (loading) return <TableSkeleton rows={6} />;

  const local = Boolean(clientPageSize && !onPageChange);
  const paginas = local ? Math.max(1, Math.ceil(data.length / clientPageSize)) : totalPages;
  const actual = local ? Math.min(paginaLocal, paginas) : page;
  const cantidad = local ? data.length : total || data.length;
  const porPagina = local ? clientPageSize : pageSize;
  const filas = local ? data.slice((actual - 1) * porPagina, actual * porPagina) : data;
  const desde = cantidad === 0 ? 0 : (actual - 1) * porPagina + 1;

  return (
    <section className="animate-aparecer overflow-hidden rounded-2xl border border-b-[3px] border-tinta/10 border-b-(--acento) bg-white shadow-sm">
      {title && (
        <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento)">
              <Icono className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm leading-tight font-extrabold">{title}</h2>
              {subtitle && <p className="text-xs text-tinta/65">{subtitle}</p>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <span className="rounded-full bg-(--acento)/15 px-3 py-1 text-xs font-bold text-(--acento-texto) tabular-nums">
              {cantidad} {itemLabel}
            </span>
          </div>
        </header>
      )}

      {filas.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={emptyTitle}
          description={emptyDescription}
          className="m-3"
        />
      ) : (
        <div className="overflow-x-auto border-t border-tinta/10">
          <table className="min-w-full divide-y divide-tinta/10 text-center text-sm">
            <thead className="bg-(--acento)/12 text-[11px] font-extrabold tracking-wider text-tinta/80 uppercase">
              <tr>
                {columns.map(({ key, label, icon: IconoCol, headerClassName = '' }) => (
                  <th
                    key={key}
                    scope="col"
                    className={`px-4 py-3 text-center whitespace-nowrap ${headerClassName}`}
                  >
                    <span className="inline-flex items-center justify-center gap-1.5">
                      {IconoCol && (
                        <IconoCol className="size-3.5 text-(--acento-texto)" aria-hidden="true" />
                      )}
                      {label}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody key={actual} className="escalonado divide-y divide-tinta/5">
              {filas.map((fila, i) => (
                <tr
                  key={fila[rowKey] ?? i}
                  className="transition-[background-color,box-shadow] hover:bg-(--acento)/8 hover:shadow-[inset_3px_0_0_var(--acento)]"
                >
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-2.5 ${col.cellClassName || ''}`}>
                      {col.render ? col.render(fila) : fila[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(local || onPageChange) && filas.length > 0 && (
        <PaginationCard
          page={actual}
          totalPages={paginas}
          total={cantidad}
          showingFrom={desde}
          showingTo={desde + filas.length - 1}
          onPageChange={local ? setPaginaLocal : onPageChange}
          itemLabel={itemLabel}
        />
      )}
    </section>
  );
}
