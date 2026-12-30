import { useState } from 'react';
import { Anuncio } from '../../components/ajustes/Anuncio.jsx';
import { useAjustes } from '../../hooks/useAjustes.js';

const CLAVE = 'rifas_anuncio_cerrado';

/** Anuncio vigente sobre el encabezado. Al cerrarlo no vuelve hasta que cambie el texto. */
export function BarraAnuncio() {
  const { anuncio } = useAjustes();
  const [cerrado, setCerrado] = useState(() => localStorage.getItem(CLAVE));
  if (!anuncio || anuncio.texto === cerrado) return null;

  function cerrar() {
    localStorage.setItem(CLAVE, anuncio.texto);
    setCerrado(anuncio.texto);
  }

  return <Anuncio {...anuncio} onCerrar={cerrar} />;
}
