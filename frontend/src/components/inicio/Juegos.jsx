import { Dices } from 'lucide-react';
import { Titulo } from '../ui/Titulo.jsx';
import { NumeroSuerte } from './NumeroSuerte.jsx';
import { Rasca } from './Rasca.jsx';

export function Juegos({ rifas }) {
  return (
    <section className="tono-petroleo seccion">
      <Titulo etiqueta="Zona de juego" icon={Dices} titulo="¿Qué número" resalte="te llama?" />
      <div className="mt-7 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <NumeroSuerte rifas={rifas} />
        <Rasca />
      </div>
    </section>
  );
}
