import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Clock,
  CreditCard,
  Grid3x3,
  ListOrdered,
  QrCode,
  ShieldCheck,
  Trophy,
} from 'lucide-react';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const PASO_MS = 5500;

const PASOS = [
  {
    icono: Grid3x3,
    titulo: 'Elige tus números',
    texto: 'Abre una rifa y toca los números libres del tablero, o pide unos al azar.',
    Vista: VistaTablero,
  },
  {
    icono: Clock,
    titulo: 'Resérvalos',
    texto: 'Quedan bloqueados para ti durante 15 minutos. Nadie más los puede tomar.',
    Vista: VistaReserva,
  },
  {
    icono: CreditCard,
    titulo: 'Paga y registra',
    texto: 'Usa QR o transferencia, anota la referencia y administración la verifica.',
    Vista: VistaPago,
  },
  {
    icono: Trophy,
    titulo: 'Sigue el sorteo',
    texto: 'El sistema saca el número al azar entre los pagados y publica el resultado.',
    Vista: VistaSorteo,
  },
];

/** Los cuatro pasos para participar. Avanzan solos hasta que la persona elige uno. */
export function Pasos() {
  const [actual, setActual] = useState(0);
  const [auto, setAuto] = useState(true);
  const { titulo, texto, Vista } = PASOS[actual];

  useEffect(() => {
    if (!auto) return undefined;
    const id = setTimeout(() => setActual((n) => (n + 1) % PASOS.length), PASO_MS);
    return () => clearTimeout(id);
  }, [actual, auto]);

  return (
    <section className="tono-ambar seccion">
      <Titulo
        etiqueta="Cómo funciona"
        icon={ListOrdered}
        titulo="Participar toma"
        resalte="cuatro pasos"
      />
      <div className="revelar mt-7 grid gap-4 lg:grid-cols-[1fr_1.05fr]">
        <ol className="grid gap-2.5">
          {PASOS.map((paso, i) => (
            <li key={paso.titulo} className="flex">
              <button
                type="button"
                aria-current={i === actual ? 'step' : undefined}
                onClick={() => {
                  setAuto(false);
                  setActual(i);
                }}
                className="group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-tinta/10 bg-white p-3.5 text-center shadow-sm transition duration-300 hover:translate-x-1 aria-[current=step]:border-ambar aria-[current=step]:bg-ambar aria-[current=step]:shadow-xl"
              >
                <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-ambar text-tinta transition group-hover:-rotate-6 group-aria-[current=step]:bg-white">
                  <paso.icono className="size-6" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold">
                    {i + 1}. {paso.titulo}
                  </span>
                  <span className="block text-sm text-tinta/75">{paso.texto}</span>
                </span>
                {auto && i === actual && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-1 origin-left animate-avance bg-tinta/60"
                    style={{ animationDuration: `${PASO_MS}ms` }}
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          ))}
        </ol>
        <div className="noche relative isolate flex min-h-80 flex-col items-center justify-center gap-5 overflow-hidden rounded-3xl p-6 text-center shadow-2xl shadow-tinta/25">
          <div key={actual} className="flex w-full animate-abrir flex-col items-center gap-4">
            <Vista />
            <div>
              <p className="font-titulo text-xl font-extrabold">{titulo}</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-white/80">{texto}</p>
            </div>
          </div>
          <Button to="/como-funciona" size="sm" variant="vidrio">
            Ver el proceso completo <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}

const ELEGIDOS = [8, 17, 23];
const TOMADOS = [2, 5, 11, 14, 20, 27];

function VistaTablero() {
  return (
    <div className="grid grid-cols-7 gap-1.5" aria-hidden="true">
      {Array.from({ length: 28 }, (_, i) => i + 1).map((n) => (
        <span
          key={n}
          className={`flex size-9 items-center justify-center rounded-lg text-xs font-extrabold sm:size-10 ${
            ELEGIDOS.includes(n)
              ? 'animate-brotar bg-ambar text-tinta [animation-delay:500ms]'
              : TOMADOS.includes(n)
                ? 'bg-white/10 text-white/40 line-through'
                : 'bg-white text-tinta'
          }`}
        >
          {n}
        </span>
      ))}
    </div>
  );
}

function VistaReserva() {
  return (
    <div className="relative flex size-44 items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90 fill-none">
        <circle cx="22" cy="22" r="19" strokeWidth="3" className="stroke-white/15" />
        <circle
          cx="22"
          cy="22"
          r="19"
          strokeWidth="3"
          pathLength="100"
          strokeDasharray="82 100"
          strokeLinecap="round"
          className="animate-dibujar stroke-ambar"
        />
      </svg>
      <span>
        <span className="block font-titulo text-4xl font-extrabold tabular-nums">15:00</span>
        <span className="text-xs text-white/75">minutos para pagar</span>
      </span>
    </div>
  );
}

function VistaPago() {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <span className="flex size-32 animate-brotar items-center justify-center rounded-3xl bg-white text-tinta shadow-xl">
        <QrCode className="size-24" strokeWidth={1.4} />
      </span>
      <span className="space-y-2 text-left text-sm font-bold">
        {['Pago enviado', 'Referencia anotada', 'Verificado'].map((estado, i) => (
          <span
            key={estado}
            className="flex animate-aparecer items-center gap-2 rounded-xl bg-white/12 px-3 py-2"
            style={{ animationDelay: `${0.3 + i * 0.35}s` }}
          >
            <span className="flex size-5 items-center justify-center rounded-full bg-verde text-tinta">
              <Check className="size-3.5" strokeWidth={3} />
            </span>
            {estado}
          </span>
        ))}
      </span>
    </div>
  );
}

function VistaSorteo() {
  return (
    <div className="flex flex-col items-center gap-3" aria-hidden="true">
      <div className="flex items-center gap-3">
        <Bolillo numero={8} className="animate-flotar" />
        <Bolillo numero={17} color="ambar" className="size-28 animate-brotar text-4xl" />
        <Bolillo numero={23} color="petroleo" className="animate-flotar [animation-delay:-3s]" />
      </div>
      <span className="flex items-center gap-1.5 rounded-full bg-verde px-3 py-1 text-xs font-extrabold text-tinta">
        <ShieldCheck className="size-4" /> Resultado publicado
      </span>
    </div>
  );
}
