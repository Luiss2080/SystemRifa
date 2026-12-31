import { useState } from 'react';
import { FileSpreadsheet, Printer } from 'lucide-react';
import { useToast } from '../ui/Toast.jsx';
import { exportarCsv } from '../admin/exportarCsv.js';
import { iconoOpcion } from './iconosFiltro.js';

const BOTON =
  'flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-extrabold whitespace-nowrap transition duration-300 hover:-translate-y-0.5 disabled:pointer-events-none disabled:opacity-45 [&>svg]:size-4';

/** Descarga la lista completa con los filtros puestos. `filas` es una lista o una función que la trae. */
// eslint-disable-next-line react-refresh/only-export-components
export function useExportar(csv) {
  const toast = useToast();
  const [ocupado, setOcupado] = useState(false);
  if (!csv) return null;
  return {
    ocupado,
    async exportar() {
      setOcupado(true);
      try {
        const filas = typeof csv.filas === 'function' ? await csv.filas() : csv.filas;
        if (!filas?.length) {
          toast.info('Nada que exportar', 'Cambia los filtros para incluir registros.');
          return;
        }
        const columnas = csv.columnas.filter((c) => c.csv).map((c) => [c.label, c.csv]);
        exportarCsv(csv.nombre, columnas, filas);
        toast.success('Archivo listo', `Registros exportados: ${filas.length}`);
      } catch {
        toast.error('No se pudo exportar', 'Revisa tu conexión e inténtalo otra vez.');
      } finally {
        setOcupado(false);
      }
    },
  };
}

/** Barra de pestañas con conteo; a la derecha, imprimir y descargar. */
export function PanelPestanas({ pestanas, conteos = {}, descarga, children }) {
  return (
    <div className="flex animate-aparecer flex-wrap items-center justify-between gap-2 rounded-2xl border border-tinta/10 bg-white p-1.5 shadow-sm print:hidden">
      {pestanas ? (
        <div
          role="group"
          aria-label={pestanas.label}
          className="flex min-w-0 flex-1 flex-wrap gap-1 max-lg:basis-full max-sm:justify-center"
        >
          {pestanas.options.map(({ value, label, cantidad = conteos[value] }) => {
            const Icono = iconoOpcion(value);
            return (
              <button
                key={String(value)}
                type="button"
                aria-pressed={value === pestanas.value}
                onClick={() => pestanas.onChange(value)}
                className="group flex h-10 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[13px] max-sm:h-9 max-sm:gap-1 max-sm:px-2 max-sm:text-xs font-bold whitespace-nowrap text-tinta/75 transition duration-300 hover:bg-(--acento)/12 aria-pressed:bg-(--acento) aria-pressed:text-(--sobre-acento) aria-pressed:shadow-md aria-pressed:shadow-tinta/20"
              >
                <Icono
                  className="size-4 text-(--acento-texto) group-aria-pressed:text-current"
                  aria-hidden="true"
                />
                {label}
                {cantidad !== undefined && (
                  <span className="rounded-full bg-tinta/8 px-1.5 py-0.5 text-[11px] font-extrabold tabular-nums group-aria-pressed:bg-white/30">
                    {cantidad}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <span className="px-3 text-xs font-bold text-tinta/70">Resultados con los filtros elegidos</span>
      )}
      <div className="flex flex-wrap items-center gap-1.5 max-lg:w-full max-lg:justify-center">
        {children}
        <button
          type="button"
          onClick={() => window.print()}
          className={`${BOTON} border border-tinta/15 bg-white hover:border-(--acento)`}
        >
          <Printer className="text-(--acento-texto)" aria-hidden="true" /> Imprimir
        </button>
        {descarga && (
          <button
            type="button"
            onClick={descarga.exportar}
            disabled={descarga.ocupado}
            className={`${BOTON} bg-linear-to-r from-tinta to-petroleo text-white shadow-md hover:brightness-125`}
          >
            <FileSpreadsheet aria-hidden="true" /> CSV
          </button>
        )}
      </div>
    </div>
  );
}
