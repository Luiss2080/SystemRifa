import { FilterX, Search, SlidersHorizontal } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { estiloCampo } from '../ui/Campo.jsx';
import { Select } from '../ui/Select.jsx';

/** Buscador y listas de filtro en una sola fila. Cada filtro es `{ label, value, onChange, options }`. */
export function PanelFilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar…',
  hasActiveFilters = false,
  onResetFilters,
  selects = [],
  extraContent,
  rightActions,
}) {
  return (
    <section
      aria-label="Filtros"
      className="animate-aparecer rounded-2xl border border-tinta/10 bg-(--acento)/10 p-3 shadow-sm"
    >
      <div className="flex flex-wrap items-end gap-2.5">
        <span className="hidden size-11 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento) lg:flex">
          <SlidersHorizontal className="size-4.5" aria-hidden="true" />
        </span>
        {onSearchChange && (
          <label className="relative min-w-56 flex-[2]">
            <span className="sr-only">Buscar</span>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-tinta/50"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className={`h-11 pr-3 pl-10 ${estiloCampo()}`}
            />
          </label>
        )}
        {selects.map(({ label, value, options, onChange }) => (
          <Select
            key={label}
            label={label}
            value={value}
            options={options}
            onValueChange={onChange}
            className="min-w-36 flex-1"
          />
        ))}
        {onResetFilters && hasActiveFilters && (
          <Button variant="secondary" onClick={onResetFilters} className="h-11 animate-aparecer">
            <FilterX /> Quitar filtros
          </Button>
        )}
        {rightActions}
      </div>
      {extraContent && <div className="mt-3 border-t border-tinta/10 pt-3">{extraContent}</div>}
    </section>
  );
}
