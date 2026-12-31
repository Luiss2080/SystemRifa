import { useId } from 'react';
import { useLocation } from 'react-router-dom';
import { Download, FilterX, Link2, Search } from 'lucide-react';
import { moduloDe } from '../../datos/menuPanel.js';
import { Button } from '../ui/Button.jsx';
import { Campo, estiloCampo } from '../ui/Campo.jsx';
import { Select } from '../ui/Select.jsx';
import { useToast } from '../ui/Toast.jsx';
import { colorPanel } from './colores.js';
import { iconoCampo } from './iconosFiltro.js';
import { PanelPestanas, useExportar } from './Pestanas.jsx';

/**
 * Control de una lista: buscador, filtros y, debajo, las pestañas con conteo.
 * Cada filtro es `{ label, value, onChange, options }`; el que lleva `pestana` se muestra como pestañas.
 * `csv` es `{ nombre, columnas, filas }` y usa el `csv` de cada columna.
 */
export function PanelFilterBar({
  titulo,
  descripcion = 'Busca, filtra y ordena. El enlace guarda la vista que elegiste.',
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Buscar…',
  hasActiveFilters = false,
  onResetFilters,
  selects = [],
  conteos,
  csv,
  children,
  rightActions,
}) {
  const { pathname } = useLocation();
  const modulo = moduloDe(pathname);
  const toast = useToast();
  const buscadorId = useId();
  const descarga = useExportar(csv);
  const pestanas = selects.find(({ pestana }) => pestana);
  const listas = selects.filter((s) => s !== pestanas);

  async function copiarEnlace() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success('Enlace copiado', 'Abre esta misma vista con sus filtros.');
    } catch {
      toast.info('Copia la dirección del navegador', 'Guarda los filtros que elegiste.');
    }
  }

  function buscar(e) {
    e.preventDefault();
    document.getElementById('resultados')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <>
      <form
        role="search"
        onSubmit={buscar}
        className="animate-aparecer rounded-3xl border border-tinta/10 bg-white p-4 shadow-sm sm:p-5 print:hidden"
      >
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-tinta/10 pb-3.5">
          <div className="flex min-w-0 flex-1 basis-72 items-center gap-3">
            <span
              className={`flex size-11 shrink-0 items-center justify-center rounded-xl shadow-md shadow-tinta/15 ${colorPanel(modulo.color).icono}`}
            >
              <Search className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base leading-tight font-extrabold">
                {titulo ?? `Control de ${modulo.texto.toLowerCase()}`}
              </h2>
              <p className="text-xs text-tinta/70">{descripcion}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={copiarEnlace}>
              <Link2 /> Copiar enlace
            </Button>
            {descarga && (
              <Button size="sm" variant="secondary" loading={descarga.ocupado} onClick={descarga.exportar}>
                {!descarga.ocupado && <Download />} Exportar
              </Button>
            )}
          </div>
        </header>
        <div className="mt-3.5 flex flex-wrap items-end gap-3">
          {onSearchChange && (
            <Campo id={buscadorId} label="Buscar" className="min-w-56 flex-[2]">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-(--acento-texto)"
                  aria-hidden="true"
                />
                <input
                  id={buscadorId}
                  type="search"
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className={`h-11 pr-3 pl-10 ${estiloCampo()}`}
                />
              </div>
            </Campo>
          )}
          {children}
          {listas.map(({ label, value, options, onChange }) => (
            <Select
              key={label}
              label={label}
              icon={iconoCampo(label)}
              value={value}
              options={options}
              onValueChange={onChange}
              className="min-w-40 flex-1 max-sm:min-w-full"
            />
          ))}
          <div className="flex gap-2 max-sm:w-full">
            <Button type="submit" className="h-11 max-sm:flex-1">
              <Search /> Buscar
            </Button>
            {onResetFilters && hasActiveFilters && (
              <Button variant="secondary" onClick={onResetFilters} className="h-11 animate-aparecer">
                <FilterX /> Quitar filtros
              </Button>
            )}
          </div>
        </div>
      </form>
      <span id="resultados" className="-mt-3 block scroll-mt-20" />
      <PanelPestanas pestanas={pestanas} conteos={conteos} descarga={descarga}>
        {rightActions}
      </PanelPestanas>
    </>
  );
}
