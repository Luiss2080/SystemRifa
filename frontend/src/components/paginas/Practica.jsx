import { useEffect, useState } from 'react';
import { Dices, Gamepad2, PartyPopper, QrCode, RotateCcw, Ticket } from 'lucide-react';
import { azar } from '../../utils/azar.js';
import { Bolillo } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { StepIndicator } from '../ui/Stepper.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const TOTAL = 40;
const VENDIDOS = [3, 7, 12, 16, 19, 24, 28, 33, 36, 40];
const MAXIMO = 5;
const SORTEO_MS = 1800;
const PASOS = [
  { label: 'Elige', hint: 'Hasta cinco números' },
  { label: 'Reserva', hint: 'Son tuyos 15 minutos' },
  { label: 'Paga', hint: 'Se verifica el pago' },
  { label: 'Sorteo', hint: 'Al azar entre pagados' },
];

/** Rifa de juguete para practicar el recorrido completo sin cuenta ni dinero. */
export function Practica() {
  const [paso, setPaso] = useState(0);
  const [mios, setMios] = useState([]);
  const [ganador, setGanador] = useState(null);

  useEffect(() => {
    if (paso !== 3 || ganador) return undefined;
    const id = setTimeout(() => {
      const pagados = [...VENDIDOS, ...mios];
      setGanador(pagados[azar(pagados.length)]);
    }, SORTEO_MS);
    return () => clearTimeout(id);
  }, [paso, ganador, mios]);

  function alternar(n) {
    setMios((lista) =>
      lista.includes(n) ? lista.filter((x) => x !== n) : lista.length < MAXIMO ? [...lista, n] : lista
    );
  }

  function alAzar() {
    const libres = Array.from({ length: TOTAL }, (_, i) => i + 1).filter((n) => !VENDIDOS.includes(n));
    const elegidos = [];
    while (elegidos.length < 3) elegidos.push(...libres.splice(azar(libres.length), 1));
    setMios(elegidos);
  }

  function reiniciar() {
    setPaso(0);
    setMios([]);
    setGanador(null);
  }

  return (
    <section className="tono-ambar seccion">
      <Titulo
        etiqueta="Demostración"
        icon={Gamepad2}
        titulo="Practica"
        resalte="sin pagar nada"
        texto="Una rifa de juguete con 40 números. Recorre los cuatro pasos y mira qué pasa en cada uno."
      />
      <div className="revelar mt-6 space-y-3">
        <StepIndicator steps={PASOS} currentStep={paso} />
        <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
          <div className="grid grid-cols-8 gap-1.5 rounded-3xl bg-white p-4 shadow-xl shadow-tinta/10 sm:grid-cols-10 sm:gap-2 sm:p-5">
            {Array.from({ length: TOTAL }, (_, i) => i + 1).map((n) => {
              const mio = mios.includes(n);
              const vendido = VENDIDOS.includes(n);
              const gano = n === ganador;
              return (
                <button
                  key={n}
                  type="button"
                  disabled={vendido || paso > 0}
                  aria-pressed={mio}
                  aria-label={`Número ${n}${vendido ? ', vendido' : ''}`}
                  onClick={() => alternar(n)}
                  className={`flex aspect-square items-center justify-center rounded-xl text-sm font-extrabold tabular-nums transition duration-300 ${
                    gano
                      ? 'z-10 scale-125 animate-latido bg-rose-600 text-white shadow-xl [--latido:var(--color-rose-500)]'
                      : mio
                        ? paso > 1
                          ? 'bg-verde text-tinta'
                          : 'scale-105 bg-ambar text-tinta shadow-lg'
                        : vendido
                          ? 'bg-petroleo/15 text-tinta/50 line-through'
                          : 'border border-tinta/15 enabled:hover:-translate-y-0.5 enabled:hover:border-ambar enabled:hover:bg-ambar/20'
                  }`}
                >
                  {n}
                </button>
              );
            })}
            <p className="col-span-full mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs font-semibold text-tinta/75">
              {[
                ['border border-tinta/25 bg-white', 'Libre'],
                ['bg-ambar', 'Tuyo, reservado'],
                ['bg-verde', 'Tuyo, pagado'],
                ['bg-petroleo/25', 'De otra persona'],
              ].map(([color, nombre]) => (
                <span key={nombre} className="flex items-center gap-1.5">
                  <span className={`size-3 rounded ${color}`} /> {nombre}
                </span>
              ))}
            </p>
          </div>

          <div
            aria-live="polite"
            className="noche relative isolate flex min-h-72 flex-col items-center justify-center overflow-hidden rounded-3xl p-6 text-center shadow-xl shadow-tinta/20"
          >
            <div key={`${paso}-${ganador}`} className="flex animate-abrir flex-col items-center gap-4">
              {paso === 0 && (
                <>
                  <Ticket className="size-16 animate-flotar text-ambar" strokeWidth={1.4} aria-hidden="true" />
                  <p>
                    {mios.length ? (
                      <>
                        Elegiste el <strong className="text-ambar">{mios.join(', ')}</strong>
                      </>
                    ) : (
                      'Toca los números libres del tablero.'
                    )}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button disabled={!mios.length} onClick={() => setPaso(1)}>
                      Reservar
                    </Button>
                    <Button variant="vidrio" onClick={alAzar}>
                      <Dices /> Al azar
                    </Button>
                  </div>
                </>
              )}
              {paso === 1 && (
                <>
                  <p className="font-titulo text-6xl font-extrabold text-ambar tabular-nums">15:00</p>
                  <p className="max-w-xs">
                    Nadie más puede tomar tus números. Si no pagas a tiempo, vuelven a quedar libres.
                  </p>
                  <Button onClick={() => setPaso(2)}>
                    <QrCode /> Registrar el pago
                  </Button>
                </>
              )}
              {paso === 2 && (
                <>
                  <QrCode className="size-20 rounded-2xl bg-white p-2 text-tinta" aria-hidden="true" />
                  <p className="max-w-xs">
                    Administración compara la referencia y confirma. Tus números ya están en verde.
                  </p>
                  <Button onClick={() => setPaso(3)}>Ir al sorteo</Button>
                </>
              )}
              {paso === 3 && !ganador && (
                <>
                  <span className="flex gap-3">
                    {['verde', 'ambar', 'petroleo'].map((color, i) => (
                      <span key={color} className="animate-bolillo" style={{ animationDuration: `${0.4 + i / 10}s` }}>
                        <Bolillo numero="?" color={color} className="size-16 text-xl" />
                      </span>
                    ))}
                  </span>
                  <p>Mezclando los números pagados…</p>
                </>
              )}
              {ganador && (
                <>
                  <Bolillo numero={ganador} color="ambar" className="size-28 text-4xl" />
                  <p className="font-titulo text-xl font-extrabold">
                    {mios.includes(ganador) ? (
                      <>
                        <PartyPopper className="mr-1.5 inline size-6 text-ambar" aria-hidden="true" />
                        ¡Salió tu número!
                      </>
                    ) : (
                      'Esta vez ganó otra persona'
                    )}
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button to="/explorar">Jugar en una rifa real</Button>
                    <Button variant="vidrio" onClick={reiniciar}>
                      <RotateCcw /> Repetir
                    </Button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
