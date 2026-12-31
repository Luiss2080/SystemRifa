import { useMemo, useState } from 'react';
import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';
import { todasLasPaginas } from '../features/rifas/todasLasPaginas.js';
import { sinTildes } from '../utils/format.js';
import { opcionValida, useEstadoUrl } from './useEstadoUrl.js';

/** Máximo que entrega la API en una consulta. */
const TODO = 100;
const POR_PAGINA = 10;
const INICIAL = { estado: '', busqueda: '', orden: '' };

/**
 * Lista paginada de un módulo con filtro por estado, búsqueda y orden.
 * Al buscar u ordenar trae hasta 100 registros, para no mirar solo la página visible.
 * `ordenes` es `[{ value, label, comparar }]`; el primero es el orden de la API.
 */
export function useListado({ clave, consultar, campos, estados, ordenes }) {
  const [elegido, setElegido] = useEstadoUrl(INICIAL);
  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(POR_PAGINA);
  const { busqueda } = elegido;
  const estado = opcionValida(estados, elegido.estado);
  const orden = opcionValida(ordenes, elegido.orden);
  const elegir = (cambio) => {
    setElegido((e) => ({ ...e, ...cambio }));
    setPagina(1);
  };

  const texto = sinTildes(busqueda);
  const { comparar } = ordenes.find(({ value }) => value === orden);
  const amplia = Boolean(texto || comparar);
  const params = {
    page: amplia ? 1 : pagina,
    limit: amplia ? TODO : porPagina,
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
    /** Lista completa con el estado elegido, para exportarla. */
    exportar: (nombre, columnas) => ({
      nombre,
      columnas,
      filas: amplia ? filas : () => todasLasPaginas((p) => consultar({ ...p, ...(estado && { estado }) })),
    }),
    filtros: {
      searchValue: busqueda,
      onSearchChange: (valor) => elegir({ busqueda: valor }),
      hasActiveFilters: Boolean(busqueda || estado || comparar),
      onResetFilters: () => {
        setElegido(INICIAL);
        setPagina(1);
      },
      selects: [
        {
          label: 'Estado',
          pestana: true,
          value: estado,
          options: estados,
          onChange: (valor) => elegir({ estado: valor }),
        },
        { label: 'Ordenar por', value: orden, options: ordenes, onChange: (valor) => elegir({ orden: valor }) },
      ],
    },
    paginacion: amplia
      ? { clientPageSize: porPagina }
      : {
          page: pagina,
          totalPages: consulta.data?.pagination.totalPages ?? 1,
          total,
          pageSize: porPagina,
          onPageChange: setPagina,
          onPageSizeChange: (cantidad) => {
            setPorPagina(cantidad);
            setPagina(1);
          },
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
  const totales = Object.fromEntries(
    estados.map((estado, i) => [estado, consultas[i].data?.pagination.total ?? 0])
  );
  // La clave vacía es la pestaña «Todos».
  return { ...totales, '': Object.values(totales).reduce((suma, n) => suma + n, 0) };
}
