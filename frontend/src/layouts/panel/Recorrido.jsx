import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { Boli } from '../../components/asistente/Boli.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { marcarVisto, yaVisto } from '../../utils/unaVez.js';
import { INICIAR_RECORRIDO, PASOS } from './pasosRecorrido.js';

const CLAVE = 'rifas_recorrido';
const DEMORA_MS = 1200;
const AIRE = 8;
const ANCHO_TARJETA = 340;

/** Marco del elemento en pantalla, o `null` si está oculto en este tamaño. */
function marcoDe({ guia }) {
  const caja = document.querySelector(`[data-guia="${guia}"]`)?.getBoundingClientRect();
  if (!caja?.width || caja.right <= 0) return null;
  return caja;
}

/** La tarjeta va al lado del menú, que es alto, y debajo de los botones de la barra. */
function lugarTarjeta(caja) {
  const ancho = Math.min(ANCHO_TARJETA, window.innerWidth - 24);
  if (caja.height > window.innerHeight / 2) {
    return { width: ancho, left: caja.right + 24, top: 120 };
  }
  const left = Math.min(caja.left, window.innerWidth - ancho - 12);
  return { width: ancho, left: Math.max(12, left), top: caja.bottom + 24 };
}

/** Recorrido guiado del panel. Sale solo la primera vez y se repite desde el menú de la cuenta. */
export function Recorrido({ nombre }) {
  const [pasos, setPasos] = useState([]);
  const [actual, setActual] = useState(0);
  const [caja, setCaja] = useState(null);
  const tarjeta = useRef(null);
  const paso = pasos[actual];

  useEffect(() => {
    const iniciar = () => {
      setPasos(PASOS.filter(marcoDe));
      setActual(0);
    };
    window.addEventListener(INICIAR_RECORRIDO, iniciar);
    // Se da por visto al aparecer: si la persona cambia de módulo sin cerrarlo, no vuelve a salir.
    const primeraVez = () => {
      marcarVisto(CLAVE);
      iniciar();
    };
    const id = yaVisto(CLAVE) ? undefined : setTimeout(primeraVez, DEMORA_MS);
    return () => {
      window.removeEventListener(INICIAR_RECORRIDO, iniciar);
      clearTimeout(id);
    };
  }, []);

  useEffect(() => {
    if (!paso) return undefined;
    const medir = () => setCaja(marcoDe(paso));
    medir();
    tarjeta.current?.focus();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, [paso]);

  function terminar() {
    setPasos([]);
    setCaja(null);
  }

  if (!paso || !caja) return null;
  const { icono: Icono, titulo, texto, acento } = paso;
  const ultimo = actual === pasos.length - 1;

  return (
    <div
      className={`fixed inset-0 z-110 ${acento}`}
      onKeyDown={(e) => {
        if (e.key === 'Escape') terminar();
        if (e.key === 'ArrowRight' && !ultimo) setActual(actual + 1);
        if (e.key === 'ArrowLeft' && actual) setActual(actual - 1);
      }}
    >
      <span
        aria-hidden="true"
        className="absolute rounded-2xl shadow-[0_0_0_200vmax_rgb(6_48_43/0.72)] ring-4 ring-(--acento) transition-all duration-500 ease-out"
        style={{
          left: caja.left - AIRE,
          top: caja.top - AIRE,
          width: caja.width + AIRE * 2,
          height: caja.height + AIRE * 2,
        }}
      />
      <div
        ref={tarjeta}
        role="dialog"
        aria-modal="true"
        aria-labelledby="recorrido-titulo"
        tabIndex={-1}
        className="absolute rounded-3xl bg-white text-tinta shadow-2xl outline-none transition-all duration-500 ease-out"
        style={lugarTarjeta(caja)}
      >
        <Boli className="absolute top-2 right-4 size-18 animate-flotar drop-shadow-lg" saluda />
        <div key={paso.guia} className="animate-aparecer p-5">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento)">
            <Icono className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-3 text-xs font-extrabold text-(--acento-texto)">
            {actual === 0 && nombre ? `Hola, ${nombre}. ` : ''}Paso {actual + 1} de {pasos.length}
          </p>
          <h2 id="recorrido-titulo" className="font-titulo text-xl leading-tight font-extrabold">
            {titulo}
          </h2>
          <p className="mt-1 text-sm text-tinta/75">{texto}</p>
        </div>
        <div className="flex items-center gap-2 border-t border-tinta/10 p-3">
          <Button size="sm" variant="ghost" onClick={terminar}>
            <X /> Saltar
          </Button>
          <span className="flex flex-1 justify-center gap-1" aria-hidden="true">
            {pasos.map(({ guia }, i) => (
              <span
                key={guia}
                className={`h-2 rounded-full transition-all duration-300 ${i === actual ? 'w-5 bg-(--acento)' : 'w-2 bg-tinta/20'}`}
              />
            ))}
          </span>
          {actual > 0 && (
            <Button
              size="sm"
              variant="secondary"
              className="px-2.5!"
              aria-label="Paso anterior"
              onClick={() => setActual(actual - 1)}
            >
              <ArrowLeft />
            </Button>
          )}
          <Button size="sm" onClick={ultimo ? terminar : () => setActual(actual + 1)}>
            {ultimo ? 'Listo' : 'Seguir'} {ultimo ? <Check /> : <ArrowRight />}
          </Button>
        </div>
      </div>
    </div>
  );
}
