import { useState } from 'react';
import { ArrowRight, Check, ScrollText, ShieldCheck, Smartphone, X } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Fichas } from '../ui/Fichas.jsx';
import { Titulo } from '../ui/Titulo.jsx';

const FICHAS = [
  { id: 'web', texto: 'En la plataforma', icon: Smartphone },
  { id: 'papel', texto: 'Con talonario', icon: ScrollText },
];

const PUNTOS = [
  ['Elegir números', 'Ves el tablero completo y tomas los que quieras.', 'Solo los que quedan en el talonario de quien vende.'],
  ['Números repetidos', 'La base de datos impide venderlos dos veces.', 'Pueden repetirse si hay varios talonarios.'],
  ['Comprobante', 'Guardado en tu cuenta, no se pierde.', 'Un papel que se puede perder o mojar.'],
  ['Sorteo', 'Al azar y solo entre números pagados.', 'Depende de quién saque el papelito.'],
  ['Resultado', 'Publicado con número, premio y alias.', 'Te enteras si alguien te avisa.'],
  ['Destino del dinero', 'Ves la meta de la causa y lo recaudado.', 'Queda en la palabra de quien organiza.'],
];

/** Compara la rifa en la web con la de talonario. */
export function Comparativa() {
  const [vista, setVista] = useState('web');
  const web = vista === 'web';

  return (
    <section className="tono-ambar seccion">
      <Titulo
        etiqueta="Garantías"
        icon={ShieldCheck}
        titulo="Rifas claras,"
        resalte="cuentas claras"
      />
      <div className="revelar mt-6">
        <Fichas etiqueta="Comparar" fichas={FICHAS} activa={vista} onChange={setVista} />
        <ul key={vista} className="escalonado mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PUNTOS.map(([tema, enWeb, enPapel]) => (
            <li
              key={tema}
              className={`group flex flex-col items-center gap-3 rounded-3xl border p-5 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl ${web ? 'border-verde/50 bg-white' : 'border-tinta/15 bg-white/60'}`}
            >
              <span
                className={`flex size-12 shrink-0 items-center justify-center rounded-2xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${web ? 'bg-verde text-tinta' : 'bg-rose-100 text-rose-700'}`}
              >
                {web ? <Check className="size-5" strokeWidth={3} /> : <X className="size-5" strokeWidth={3} />}
              </span>
              <span>
                <strong className="block text-sm font-extrabold">{tema}</strong>
                <span className="text-sm text-tinta/75">{web ? enWeb : enPapel}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-6 text-center">
          <Button to="/garantias">
            Conocer todas las garantías <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
