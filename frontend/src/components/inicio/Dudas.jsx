import { ArrowRight, CircleHelp, MessageCircle } from 'lucide-react';
import { PREGUNTAS } from '../../datos/preguntas.js';
import { Boli } from '../asistente/Boli.jsx';
import { Acordeon } from '../ui/Acordeon.jsx';
import { Button } from '../ui/Button.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const abrirAsistente = () => window.dispatchEvent(new CustomEvent('open-help-widget'));

export function Dudas() {
  return (
    <section className="tono-petroleo seccion">
      <div className="grid items-center gap-7 lg:grid-cols-[1fr_1.25fr]">
        <div className="flex flex-col items-center gap-4 text-center">
          <Titulo
            etiqueta="Preguntas"
            icon={CircleHelp}
            titulo="Resolvemos"
            resalte="tus dudas"
          />
          <Boli className="size-36 animate-flotar drop-shadow-xl" saluda />
          <div className="flex flex-wrap justify-center gap-2.5">
            <Button onClick={abrirAsistente}>
              <MessageCircle /> Preguntar a Boli
            </Button>
            <Button to="/preguntas-frecuentes" variant="secondary">
              Ver todas <ArrowRight />
            </Button>
          </div>
        </div>
        <div className="revelar">
          <Acordeon items={PREGUNTAS.filter((p) => p.portada)} />
        </div>
      </div>
    </section>
  );
}
