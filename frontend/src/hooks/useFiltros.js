import { useMemo, useState } from 'react';
import { sinTildes } from '../utils/format.js';
import { opcionValida, useEstadoUrl } from './useEstadoUrl.js';

/** «Situación» pasa a «situacion», para que la dirección quede limpia. */
const clave = (label) => sinTildes(label).replaceAll(' ', '-');

/**
 * Filtra y ordena una lista completa en el navegador, y guarda lo elegido en la dirección.
 * `filtros` es `[{ label, options, cumple(fila, valor) }]`; el valor vacío no filtra y el primer
 * filtro se muestra como pestañas con su conteo. `ordenes` es `[{ value, label, comparar }]`.
 * Devuelve `visibles` y las propiedades de PanelFilterBar.
 */
export function useFiltros(filas, { campos, filtros = [], ordenes }) {
  const [inicial] = useState(() => ({
    texto: '',
    orden: ordenes[0].value,
    ...Object.fromEntries(filtros.map(({ label }) => [clave(label), ''])),
  }));
  const [elegido, setElegido] = useEstadoUrl(inicial);
  const elegir = (campo) => (valor) => setElegido((e) => ({ ...e, [campo]: valor }));
  const orden = opcionValida(ordenes, elegido.orden);

  const { visibles, conteos } = useMemo(() => {
    const texto = sinTildes(elegido.texto);
    /** La dirección guarda textos: se recupera el valor original de la opción. */
    const valorDe = ({ label, options }) =>
      options.find((o) => String(o.value) === String(elegido[clave(label)]))?.value ?? '';
    const pasa = (filtro, valor) => (fila) => valor === '' || filtro.cumple(fila, valor);
    const [primero, ...resto] = filtros;
    const { comparar } = ordenes.find(({ value }) => value === orden);

    const base = (filas ?? []).filter(
      (fila) =>
        (!texto || campos(fila).some((v) => sinTildes(v).includes(texto))) &&
        resto.every((filtro) => pasa(filtro, valorDe(filtro))(fila))
    );
    const halladas = primero ? base.filter(pasa(primero, valorDe(primero))) : base;
    return {
      visibles: comparar ? halladas.sort(comparar) : halladas,
      conteos: Object.fromEntries(
        (primero?.options ?? []).map(({ value }) => [value, base.filter(pasa(primero, value)).length])
      ),
    };
  }, [filas, elegido, orden, campos, filtros, ordenes]);

  return {
    visibles,
    barra: {
      conteos,
      searchValue: elegido.texto,
      onSearchChange: elegir('texto'),
      hasActiveFilters: Object.keys(inicial).some((campo) => elegido[campo] !== inicial[campo]),
      onResetFilters: () => setElegido(inicial),
      selects: [
        ...filtros.map(({ label, options }, i) => ({
          label,
          pestana: i === 0,
          value: options.find((o) => String(o.value) === String(elegido[clave(label)]))?.value ?? '',
          options,
          onChange: elegir(clave(label)),
        })),
        { label: 'Ordenar por', value: orden, options: ordenes, onChange: elegir('orden') },
      ],
    },
  };
}
