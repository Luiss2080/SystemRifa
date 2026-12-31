import { useState } from 'react';
import { ListChecks, SearchX } from 'lucide-react';
import { EmptyState } from './Feedback.jsx';
import { PaginationCard } from './Paginacion.jsx';
import { TableSkeleton } from './Skeleton.jsx';

/** Claves que ocupan toda la fila en el celular: los extremos, las `ancha` y la que quedaría sin pareja. */
function clavesAnchas(columnas) {
  const medias = columnas.slice(1, -1).filter(({ ancha }) => !ancha);
  const sola = medias.length % 2 ? medias.at(-1) : null;
  return new Set(columnas.filter((c) => c === sola || !medias.includes(c)).map(({ key }) => key));
}

/**
 * Tabla con encabezados centrados con icono. Cada columna es `{ key, label, icon, render, ancha }`.
 * En el celular cada fila es una tarjeta, así no se corta ninguna columna.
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
  onPageSizeChange,
  pageSize = 15,
  clientPageSize = 0,
  itemLabel = 'registros',
  rowKey = 'id',
}) {
  const [paginaLocal, setPaginaLocal] = useState(1);
  const [tamanoLocal, setTamanoLocal] = useState(clientPageSize);

  function cambiarTamano(cantidadNueva) {
    setTamanoLocal(cantidadNueva);
    setPaginaLocal(1);
  }

  if (loading) return <TableSkeleton rows={6} />;

  const local = Boolean(clientPageSize && !onPageChange);
  const paginas = local ? Math.max(1, Math.ceil(data.length / tamanoLocal)) : totalPages;
  const actual = local ? Math.min(paginaLocal, paginas) : page;
  const cantidad = local ? data.length : total || data.length;
  const porPagina = local ? tamanoLocal : pageSize;
  const filas = local ? data.slice((actual - 1) * porPagina, actual * porPagina) : data;
  const anchas = clavesAnchas(columns);
  const desde = cantidad === 0 ? 0 : (actual - 1) * porPagina + 1;

  return (
    <section className="animate-aparecer overflow-hidden rounded-3xl border border-b-[3px] border-tinta/10 border-b-(--acento) bg-white shadow-sm">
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
          <table className="min-w-full divide-y divide-tinta/10 text-center text-sm max-md:block">
            <thead className="max-md:sr-only bg-(--acento)/12 text-[11px] font-extrabold tracking-wider text-tinta/80 uppercase">
              <tr>
                {columns.map(({ key, label, icon: IconoCol, headerClassName = '' }) => (
                  <th
                    key={key}
                    scope="col"
                    className={`px-3 py-3 text-center whitespace-nowrap ${headerClassName}`}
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
            <tbody key={actual} className="escalonado divide-y divide-tinta/5 max-md:block max-md:divide-y-0 max-md:space-y-3 max-md:p-3">
              {filas.map((fila, i) => (
                <tr
                  key={fila[rowKey] ?? i}
                  className="transition-[background-color,box-shadow] max-md:grid max-md:grid-cols-2 max-md:rounded-2xl max-md:border max-md:border-tinta/10 max-md:py-1.5 max-md:shadow-sm hover:bg-(--acento)/8 hover:shadow-[inset_3px_0_0_var(--acento)]"
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-3 py-2.5 max-md:flex max-md:min-w-0 max-md:flex-col max-md:items-center max-md:justify-center max-md:px-2 max-md:wrap-anywhere max-md:[&>*]:max-w-full ${anchas.has(col.key) ? 'max-md:col-span-2' : ''} ${col.cellClassName || ''}`}
                    >
                      <span className="mb-1 flex items-center gap-1 text-[11px] font-bold text-tinta/65 md:hidden">
                        {col.icon && <col.icon className="size-3.5 text-(--acento-texto)" aria-hidden="true" />}
                        {col.label}
                      </span>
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
          pageSize={porPagina}
          onPageSizeChange={local ? cambiarTamano : onPageSizeChange}
          itemLabel={itemLabel}
        />
      )}
    </section>
  );
}
