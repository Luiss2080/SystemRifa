import { useMemo, useState } from 'react';
import { sinTildes } from '../utils/format.js';

/**
 * Filtra y ordena una lista completa en el navegador.
 * `filtros` es `[{ label, options, cumple(fila, valor) }]`; el valor vacío no filtra.
 * `ordenes` es `[{ value, label, comparar }]`. Devuelve `visibles` y las propiedades de PanelFilterBar.
 */
export function useFiltros(filas, { campos, filtros = [], ordenes }) {
  const inicial = { texto: '', orden: ordenes[0].value };
  const [elegido, setElegido] = useState(inicial);
  const elegir = (campo) => (valor) => setElegido((e) => ({ ...e, [campo]: valor }));

  const visibles = useMemo(() => {
    const texto = sinTildes(elegido.texto);
    const activos = filtros.filter(({ label }) => elegido[label]);
    const { comparar } = ordenes.find(({ value }) => value === elegido.orden);
    const halladas = (filas ?? []).filter(
      (fila) =>
        (!texto || campos(fila).some((v) => sinTildes(v).includes(texto))) &&
        activos.every(({ label, cumple }) => cumple(fila, elegido[label]))
    );
    return comparar ? halladas.sort(comparar) : halladas;
  }, [filas, elegido, campos, filtros, ordenes]);

  return {
    visibles,
    barra: {
      searchValue: elegido.texto,
      onSearchChange: elegir('texto'),
      hasActiveFilters:
        Boolean(elegido.texto) ||
        elegido.orden !== inicial.orden ||
        filtros.some(({ label }) => elegido[label]),
      onResetFilters: () => setElegido(inicial),
      selects: [
        ...filtros.map(({ label, options }) => ({
          label,
          value: elegido[label] ?? '',
          options,
          onChange: elegir(label),
        })),
        { label: 'Ordenar por', value: elegido.orden, options: ordenes, onChange: elegir('orden') },
      ],
    },
  };
}
