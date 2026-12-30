import { useEffect, useRef, useState } from 'react';
import { Bike, Gift, Hand, RotateCcw, Smartphone, Tv } from 'lucide-react';
import { azar } from '../../utils/azar.js';
import { Button } from '../ui/Button.jsx';
import { Confeti } from '../ui/Confeti.jsx';

const FIGURAS = [Tv, Bike, Smartphone, Gift];
const GROSOR = 48;
const RASCADO_MINIMO = 0.5;

/** Al menos una de cada tres jugadas trae tres figuras iguales, para que se vea la celebración. */
function repartir() {
  const primera = azar(FIGURAS.length);
  if (azar(3) === 0) return [primera, primera, primera];
  return [primera, azar(FIGURAS.length), azar(FIGURAS.length)];
}

/** Boleto de demostración que se rasca con el cursor o el dedo. No entrega premios. */
export function Rasca() {
  const [jugada, setJugada] = useState(() => ({ id: 0, figuras: repartir() }));
  const [abierto, setAbierto] = useState(false);
  const iguales = new Set(jugada.figuras).size === 1;

  function otra() {
    setJugada(({ id }) => ({ id: id + 1, figuras: repartir() }));
    setAbierto(false);
  }

  return (
    <article className="revelar entra-derecha relative flex flex-col overflow-hidden rounded-3xl bg-ambar p-5 text-tinta shadow-xl shadow-tinta/15 sm:p-7">
      <h3 className="flex items-center justify-center gap-3 font-titulo text-2xl font-extrabold">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-tinta text-ambar">
          <Hand className="size-6" aria-hidden="true" />
        </span>
        Rasca el boleto
      </h3>
      <div className="relative mt-4 h-36 touch-none overflow-hidden rounded-2xl border-4 border-dashed border-white bg-white">
        <div className="grid h-full grid-cols-3 place-items-center">
          {jugada.figuras.map((figura, i) => {
            const Figura = FIGURAS[figura];
            return (
              <Figura
                key={`${jugada.id}-${i}`}
                className={`size-16 text-petroleo ${abierto ? 'animate-brotar' : ''}`}
                strokeWidth={1.5}
                aria-hidden="true"
              />
            );
          })}
        </div>
        {!abierto && <Lamina key={jugada.id} onListo={() => setAbierto(true)} />}
      </div>
      {abierto && iguales && <Confeti key={jugada.id} />}
      <div className="mt-4 flex flex-1 flex-col items-center justify-center gap-3">
        <p aria-live="polite" className="text-sm font-extrabold">
          {!abierto && 'Pasa el dedo o el cursor sobre la lámina.'}
          {abierto && (iguales ? '¡Tres iguales! Hoy andas con suerte.' : 'Esta vez no coincidieron.')}
        </p>
        <Button size="sm" variant="claro" onClick={abierto ? otra : () => setAbierto(true)}>
          {abierto && <RotateCcw />} {abierto ? 'Otro boleto' : 'Destapar todo'}
        </Button>
      </div>
      <p className="mt-2 text-xs font-semibold">Es solo un juego de demostración: no da premios.</p>
    </article>
  );
}

/** Lámina de color dibujada en un lienzo que se borra al pasar por encima. */
function Lamina({ onListo }) {
  const lienzo = useRef(null);
  const ultimo = useRef(null);

  useEffect(() => {
    const nodo = lienzo.current;
    nodo.width = nodo.offsetWidth;
    nodo.height = nodo.offsetHeight;
    const ctx = nodo.getContext('2d', { willReadFrequently: true });
    const brillo = ctx.createLinearGradient(0, 0, nodo.width, nodo.height);
    ['#0c5a57', '#4fb286', '#0c5a57', '#4fb286'].forEach((color, i) => brillo.addColorStop(i / 3, color));
    ctx.fillStyle = brillo;
    ctx.fillRect(0, 0, nodo.width, nodo.height);
    ctx.fillStyle = '#fff';
    ctx.font = '800 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RASCA AQUÍ', nodo.width / 2, nodo.height / 2);
  }, []);

  function rascar({ nativeEvent }) {
    const ctx = lienzo.current.getContext('2d');
    const punto = [nativeEvent.offsetX, nativeEvent.offsetY];
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = GROSOR;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(...(ultimo.current ?? punto));
    ctx.lineTo(...punto);
    ctx.stroke();
    ultimo.current = punto;
  }

  /** Mira un píxel de cada 32: basta para saber cuánto se destapó. */
  function revisar() {
    ultimo.current = null;
    const { width, height } = lienzo.current;
    const { data } = lienzo.current.getContext('2d').getImageData(0, 0, width, height);
    let vacios = 0;
    for (let i = 3; i < data.length; i += 128) if (data[i] === 0) vacios += 1;
    if (vacios / (data.length / 128) > RASCADO_MINIMO) onListo();
  }

  return (
    <canvas
      ref={lienzo}
      aria-hidden="true"
      onPointerMove={rascar}
      onPointerUp={revisar}
      onPointerLeave={revisar}
      className="absolute inset-0 size-full cursor-grab"
    />
  );
}
