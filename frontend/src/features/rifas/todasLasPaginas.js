const POR_CONSULTA = 100;

/** Recorre un listado paginado y devuelve todos sus registros. */
export async function todasLasPaginas(consultar) {
  const primera = await consultar({ page: 1, limit: POR_CONSULTA });
  const items = [...primera.items];
  for (let page = 2; page <= primera.pagination.totalPages; page += 1) {
    items.push(...(await consultar({ page, limit: POR_CONSULTA })).items);
  }
  return items;
}
