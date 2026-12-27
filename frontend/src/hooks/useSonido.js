import { useEffect, useRef, useState } from 'react';

/** [frecuencia en Hz, inicio en s, duración en s] */
const FANFARRIA = [
  [523, 0, 0.18],
  [659, 0.15, 0.18],
  [784, 0.3, 0.18],
  [1047, 0.45, 0.7],
  [784, 0.45, 0.7],
];
const TOQUES_BOLILLERO = 26;

/** Sonidos del sorteo hechos con Web Audio. Empiezan apagados: el navegador exige una pulsación. */
export function useSonido() {
  const [activo, setActivo] = useState(false);
  const contexto = useRef(null);

  useEffect(() => () => contexto.current?.close(), []);

  function nota(hz, desde, dura, tipo, volumen) {
    const audio = contexto.current;
    const inicio = audio.currentTime + desde;
    const oscilador = audio.createOscillator();
    const ganancia = audio.createGain();
    oscilador.type = tipo;
    oscilador.frequency.value = hz;
    ganancia.gain.setValueAtTime(volumen, inicio);
    ganancia.gain.exponentialRampToValueAtTime(0.001, inicio + dura);
    oscilador.connect(ganancia).connect(audio.destination);
    oscilador.start(inicio);
    oscilador.stop(inicio + dura);
  }

  return {
    activo,
    alternar() {
      contexto.current ??= new AudioContext();
      if (activo) {
        contexto.current.suspend();
      } else {
        contexto.current.resume();
        nota(784, 0, 0.2, 'triangle', 0.15);
      }
      setActivo(!activo);
    },
    /** Golpes de los bolillos durante `segundos` y la fanfarria al salir el número. */
    sortear(segundos) {
      if (!activo) return;
      for (let i = 0; i < TOQUES_BOLILLERO; i += 1) {
        nota(260 + ((i * 97) % 240), (i / TOQUES_BOLILLERO) * segundos, 0.06, 'square', 0.05);
      }
      FANFARRIA.forEach(([hz, desde, dura]) => nota(hz, segundos + desde, dura, 'triangle', 0.22));
    },
  };
}
