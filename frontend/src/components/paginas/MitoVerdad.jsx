import { useState } from 'react';
import { ArrowRight, Check, Lightbulb, RotateCcw, X } from 'lucide-react';
import { Boli } from '../asistente/Boli.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const FRASES = [
  { frase: 'Los primeros números tienen más oportunidad de ganar.', verdad: false, porque: 'Todos los números pagados tienen la misma oportunidad.' },
  { frase: 'Una reserva sin pago no entra al sorteo.', verdad: true, porque: 'Solo participan los números con pago confirmado.' },
  { frase: 'Quien organiza la rifa elige al ganador.', verdad: false, porque: 'El sistema saca el número al azar; nadie lo elige a mano.' },
  { frase: 'Si gano, se publica mi teléfono.', verdad: false, porque: 'En público solo aparecen tu alias y tus iniciales.' },
  { frase: 'Tener más números sube mi probabilidad.', verdad: true, porque: 'Cada número pagado es una oportunidad más en el sorteo.' },
];

/** Juego corto: decidir si cada frase es mito o verdad. */
export function MitoVerdad() {
  const [turno, setTurno] = useState(0);
  const [aciertos, setAciertos] = useState(0);
  const [respuesta, setRespuesta] = useState(null);
  const terminado = turno === FRASES.length;
  const { frase, verdad, porque } = FRASES[Math.min(turno, FRASES.length - 1)];
  const acerto = respuesta === verdad;

  function responder(valor) {
    setRespuesta(valor);
    if (valor === verdad) setAciertos((n) => n + 1);
  }

  function reiniciar() {
    setTurno(0);
    setAciertos(0);
    setRespuesta(null);
  }

  return (
    <section className="tono-ambar seccion">
      <Titulo etiqueta="Juego rápido" icon={Lightbulb} titulo="¿Mito" resalte="o verdad?" />
      <div className="revelar mx-auto mt-7 max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-tinta/15">
        <div className="flex gap-1.5 bg-tinta p-3" aria-hidden="true">
          {FRASES.map(({ frase: clave }, i) => (
            <span key={clave} className="h-2 flex-1 overflow-hidden rounded-full bg-white/20">
              <span
                className={`block h-full rounded-full bg-ambar transition-[width] duration-500 ${i < turno || (i === turno && respuesta !== null) ? 'w-full' : 'w-0'}`}
              />
            </span>
          ))}
        </div>
        <div className="flex min-h-64 items-center gap-6 p-6 sm:p-8">
          <Boli className="size-32 shrink-0 animate-flotar max-sm:hidden" saluda={terminado || acerto} />
          <div
            key={`${turno}-${respuesta}`}
            aria-live="polite"
            className="flex-1 animate-abrir max-sm:text-center"
          >
            {terminado ? (
              <>
                <p className="font-titulo text-2xl font-extrabold sm:text-3xl">
                  Acertaste {aciertos} de {FRASES.length}
                </p>
                <p className="mt-1 text-tinta/75">
                  {aciertos === FRASES.length
                    ? 'Conoces la plataforma al detalle. Ya puedes jugar con confianza.'
                    : 'Ahora ya sabes cómo funciona de verdad. ¿Lo intentas otra vez?'}
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5 max-sm:justify-center">
                  <Button to="/explorar">
                    Ver las rifas <ArrowRight />
                  </Button>
                  <Button variant="secondary" onClick={reiniciar}>
                    <RotateCcw /> Jugar otra vez
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-extrabold tracking-widest text-(--acento-texto) uppercase">
                  Frase {turno + 1} de {FRASES.length}
                </p>
                <p className="mt-1 font-titulo text-xl leading-snug font-extrabold sm:text-2xl">«{frase}»</p>
                {respuesta === null ? (
                  <div className="mt-5 flex gap-2.5 max-sm:justify-center">
                    <Button size="lg" onClick={() => responder(true)} className="acento-verde">
                      <Check /> Verdad
                    </Button>
                    <Button size="lg" onClick={() => responder(false)} className="acento-petroleo">
                      <X /> Mito
                    </Button>
                  </div>
                ) : (
                  <>
                    <p
                      className={`mt-4 rounded-2xl p-3.5 text-sm ${acerto ? 'bg-verde/20' : 'bg-rose-100'}`}
                    >
                      <strong>{acerto ? '¡Correcto!' : `Es ${verdad ? 'verdad' : 'un mito'}.`}</strong>{' '}
                      {porque}
                    </p>
                    <Button
                      className="mt-3"
                      onClick={() => {
                        setTurno((n) => n + 1);
                        setRespuesta(null);
                      }}
                    >
                      {turno + 1 === FRASES.length ? 'Ver mi resultado' : 'Siguiente'} <ArrowRight />
                    </Button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
