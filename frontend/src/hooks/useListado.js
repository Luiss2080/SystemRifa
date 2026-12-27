import { useMemo, useState } from 'react';
import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';
import { sinTildes } from '../utils/format.js';

/** Máximo que entrega la API en una consulta. */
const TODO = 100;
const POR_PAGINA = 10;

/**
 * Lista paginada de un módulo con filtro por estado, búsqueda y orden.
 * Al buscar u ordenar trae hasta 100 registros, para no mirar solo la página visible.
 * `ordenes` es `[{ value, label, comparar }]`; el primero es el orden de la API.
 */
export function useListado({ clave, consultar, campos, estados, ordenes }) {
  const [estado, setEstado] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState(ordenes[0].value);
  const [pagina, setPagina] = useState(1);

  const texto = sinTildes(busqueda);
  const { comparar } = ordenes.find(({ value }) => value === orden);
  const amplia = Boolean(texto || comparar);
  const params = {
    page: amplia ? 1 : pagina,
    limit: amplia ? TODO : POR_PAGINA,
    ...(estado ? { estado } : {}),
  };

  const consulta = useQuery({
    queryKey: [clave, params],
    queryFn: () => consultar(params),
    placeholderData: keepPreviousData,
  });

  const filas = useMemo(() => {
    const base = consulta.data?.items ?? [];
    const halladas = texto
      ? base.filter((fila) => campos(fila).some((v) => sinTildes(v).includes(texto)))
      : base;
    return comparar ? [...halladas].sort(comparar) : halladas;
  }, [consulta.data, texto, comparar, campos]);

  const total = amplia ? filas.length : (consulta.data?.pagination.total ?? 0);

  return {
    consulta,
    filas,
    total,
    filtros: {
      searchValue: busqueda,
      onSearchChange: setBusqueda,
      hasActiveFilters: Boolean(busqueda || estado || comparar),
      onResetFilters: () => {
        setBusqueda('');
        setEstado('');
        setOrden(ordenes[0].value);
        setPagina(1);
      },
      selects: [
        {
          label: 'Estado',
          value: estado,
          options: estados,
          onChange: (valor) => {
            setEstado(valor);
            setPagina(1);
          },
        },
        { label: 'Ordenar por', value: orden, options: ordenes, onChange: setOrden },
      ],
    },
    paginacion: amplia
      ? { clientPageSize: POR_PAGINA }
      : {
          page: pagina,
          totalPages: consulta.data?.pagination.totalPages ?? 1,
          total,
          pageSize: POR_PAGINA,
          onPageChange: setPagina,
        },
  };
}

/** Cuántos registros hay en cada estado, según la API. */
export function useTotales(clave, consultar, estados) {
  const consultas = useQueries({
    queries: estados.map((estado) => ({
      queryKey: [clave, 'total', estado],
      queryFn: () => consultar({ page: 1, limit: 1, estado }),
    })),
  });
  return Object.fromEntries(
    estados.map((estado, i) => [estado, consultas[i].data?.pagination.total ?? 0])
  );
}
