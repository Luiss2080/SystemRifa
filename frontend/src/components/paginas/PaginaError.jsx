import { useState } from 'react';
import { Heart, RotateCcw } from 'lucide-react';
import { azar } from '../../utils/azar.js';
import { Boli } from '../asistente/Boli.jsx';
import { Chispas, Franja } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';

const BOLETOS = 8;
const ACENTOS = ['acento-verde', 'acento-ambar', 'acento-petroleo'];

/** Página de aviso con un juego: encontrar el corazón escondido bajo un boleto. */
export function PaginaError({ codigo, titulo, texto, acciones }) {
  const [premiado, setPremiado] = useState(() => azar(BOLETOS));
  const [abiertos, setAbiertos] = useState([]);
  const encontrado = abiertos.includes(premiado);

  return (
    <section className="noche seccion relative isolate flex flex-1 items-center overflow-hidden">
      <Chispas />
      <Franja className="absolute inset-x-0 bottom-0" />
      <div className="grid w-full items-center gap-8 lg:grid-cols-2">
        <div className="flex flex-col items-center gap-4 text-center lg:items-start lg:text-left">
          <p className="flex animate-aparecer items-center gap-2 font-titulo text-8xl leading-none font-extrabold text-ambar sm:text-9xl">
            <span className="sr-only">Error {codigo}</span>
            <span aria-hidden="true">{codigo[0]}</span>
            <Boli className="size-24 animate-flotar sm:size-32" saluda />
            <span aria-hidden="true">{codigo[2]}</span>
          </p>
          <h1 className="animate-linea font-titulo text-3xl leading-tight font-extrabold tracking-tight text-balance uppercase sm:text-4xl">
            {titulo}
          </h1>
          <p className="max-w-md text-white/85">{texto}</p>
          <div className="flex flex-wrap justify-center gap-2.5">
            {acciones.map(({ texto: nombre, icon: Icono, ...destino }, i) => (
              <Button key={nombre} variant={i ? 'vidrio' : 'primary'} {...destino}>
                <Icono /> {nombre}
              </Button>
            ))}
          </div>
        </div>

        <div className="animate-abrir rounded-3xl border border-white/20 bg-white/8 p-5 text-center backdrop-blur-sm sm:p-6">
          <p className="font-extrabold" aria-live="polite">
            {encontrado
              ? `¡Lo encontraste en ${abiertos.length} ${abiertos.length === 1 ? 'intento' : 'intentos'}!`
              : 'Ya que estás aquí: ¿bajo qué boleto está el corazón?'}
          </p>
          <div className="mt-4 grid grid-cols-4 gap-2.5">
            {Array.from({ length: BOLETOS }, (_, i) => {
              const abierto = abiertos.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={abierto || encontrado}
                  onClick={() => setAbiertos((lista) => [...lista, i])}
                  aria-label={`Boleto ${i + 1}`}
                  className={`flex aspect-[3/4] items-center justify-center rounded-2xl border-2 border-dashed font-titulo text-2xl font-extrabold transition duration-500 enabled:hover:-translate-y-1.5 enabled:hover:rotate-3 ${ACENTOS[i % 3]} ${
                    abierto
                      ? 'border-white/30 bg-white/10 text-white/50'
                      : 'border-white/50 bg-(--acento) text-(--sobre-acento) shadow-xl'
                  }`}
                >
                  {abierto && i === premiado ? (
                    <Heart className="size-10 animate-brotar fill-rose-500 text-rose-500" />
                  ) : (
                    i + 1
                  )}
                </button>
              );
            })}
          </div>
          <Button
            size="sm"
            variant="vidrio"
            className="mt-4"
            disabled={!abiertos.length}
            onClick={() => {
              setAbiertos([]);
              setPremiado(azar(BOLETOS));
            }}
          >
            <RotateCcw /> Jugar otra vez
          </Button>
        </div>
      </div>
    </section>
  );
}
