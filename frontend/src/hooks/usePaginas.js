import { useState } from 'react';

/**
 * Reparte una lista completa en páginas. Vuelve a la primera cuando cambia la cantidad de filas,
 * por ejemplo al filtrar. Devuelve `enPagina` y las propiedades de PaginationCard.
 */
export function usePaginas(lista, inicial) {
  const total = lista.length;
  const [porPagina, setPorPagina] = useState(inicial);
  const [elegida, setElegida] = useState({ pagina: 1, total });

  const paginas = Math.max(1, Math.ceil(total / porPagina));
  const actual = elegida.total === total ? Math.min(elegida.pagina, paginas) : 1;
  const inicio = (actual - 1) * porPagina;
  const enPagina = lista.slice(inicio, inicio + porPagina);

  return {
    enPagina,
    esUltima: actual === paginas,
    paginacion: {
      page: actual,
      totalPages: paginas,
      total,
      showingFrom: total ? inicio + 1 : 0,
      showingTo: inicio + enPagina.length,
      onPageChange: (pagina) => setElegida({ pagina, total }),
      pageSize: porPagina,
      onPageSizeChange: (cantidad) => {
        setPorPagina(cantidad);
        setElegida({ pagina: 1, total });
      },
    },
  };
}
