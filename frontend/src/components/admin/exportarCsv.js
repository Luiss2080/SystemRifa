/** Texto seguro para una celda: escapa comillas y evita que la hoja lo lea como fórmula. */
function celda(valor) {
  let texto = String(valor ?? '');
  if (/^[=+\-@\t\r]/.test(texto)) texto = `'${texto}`;
  return `"${texto.replace(/"/g, '""')}"`;
}

/** Descarga un CSV que Excel abre con tildes y columnas. `columnas` es `[[título, fila => valor]]`. */
export function exportarCsv(nombre, columnas, filas) {
  const lineas = [
    columnas.map(([titulo]) => celda(titulo)),
    ...filas.map((fila) => columnas.map(([, leer]) => celda(leer(fila)))),
  ].map((linea) => linea.join(';'));
  const url = URL.createObjectURL(
    new Blob([`\uFEFF${lineas.join('\r\n')}`], { type: 'text/csv;charset=utf-8' })
  );
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = `${nombre}-${new Date().toISOString().slice(0, 10)}.csv`;
  enlace.click();
  URL.revokeObjectURL(url);
}
