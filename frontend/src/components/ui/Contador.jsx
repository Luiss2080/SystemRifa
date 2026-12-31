import { useEffect, useRef } from 'react';
import { formatearEntero } from '../../utils/format.js';

const DURACION = 1200;
const reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Cifra que sube hasta su valor cuando asoma en pantalla. Acepta texto alrededor: «Bs 1.250,00». */
export function Contador({ valor, className = '' }) {
  const ref = useRef(null);
  const final = String(valor ?? '');

  useEffect(() => {
    const nodo = ref.current;
    const partes = /^(\D*)(\d[\d.]*)(.*)$/s.exec(final);
    if (!nodo || !partes || reducido) return undefined;
    const [, antes, numero, despues] = partes;
    const meta = Number(numero.replace(/\./g, ''));
    let cuadro = 0;
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      observador.disconnect();
      const inicio = performance.now();
      const paso = (ahora) => {
        const avance = Math.min((ahora - inicio) / DURACION, 1);
        const actual = Math.round(meta * (1 - (1 - avance) ** 4));
        nodo.textContent = avance < 1 ? antes + formatearEntero(actual) + despues : final;
        if (avance < 1) cuadro = requestAnimationFrame(paso);
      };
      cuadro = requestAnimationFrame(paso);
    });
    observador.observe(nodo);
    return () => {
      observador.disconnect();
      cancelAnimationFrame(cuadro);
      nodo.textContent = final;
    };
  }, [final]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {final}
    </span>
  );
}
