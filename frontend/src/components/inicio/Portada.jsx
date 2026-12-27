import { ArrowRight, HeartHandshake, ShieldCheck, Sparkles, Ticket, Trophy } from 'lucide-react';
import { Chispas, Franja } from '../ui/Adornos.jsx';
import { Button } from '../ui/Button.jsx';
import { Contador } from '../ui/Contador.jsx';
import { Etiqueta } from '../ui/Etiqueta.jsx';
import { Bolillero } from './Bolillero.jsx';

/** Portada de impacto: mensaje, acciones, cifras reales y el bolillero para jugar. */
export function PortadaInicio({ metricas, rifas }) {
  const cifras = [
    [Ticket, 'Números vendidos', metricas?.ticketsVendidosTotal, 'bg-verde'],
    [HeartHandshake, 'Causas en la web', metricas?.causasActivas, 'bg-ambar'],
    [Trophy, 'Premios entregados', metricas?.premiosEntregados, 'bg-white'],
  ];

  return (
    <section className="noche relative isolate overflow-hidden">
      <Chispas />
      <Franja className="absolute inset-x-0 bottom-0" />
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-9 lg:grid-cols-[1.15fr_1fr] lg:px-8 lg:py-12">
        <div className="max-lg:text-center">
          <Etiqueta icon={ShieldCheck} oscura className="animate-aparecer">
            Pagos verificados y sorteos públicos
          </Etiqueta>
          <h1 className="mt-5 font-titulo text-4xl leading-[1.05] font-extrabold tracking-tight text-balance uppercase sm:text-5xl lg:text-6xl">
            <span className="block animate-linea">Elige un número,</span>
            <span className="block animate-linea [animation-delay:120ms]">
              <span className="mt-1 inline-block -rotate-1 rounded-2xl bg-ambar px-4 py-1 text-tinta shadow-2xl">
                cambia una vida
              </span>
            </span>
          </h1>
          <p className="mt-5 max-w-xl animate-aparecer text-pretty text-white/85 [animation-delay:260ms] max-lg:mx-auto sm:text-lg">
            Participa por premios desde unos pocos bolivianos. Lo que pagas apoya a albergues,
            comedores, escuelas y brigadas de salud de Bolivia.
          </p>
          <div className="mt-6 flex animate-aparecer flex-wrap gap-3 [animation-delay:380ms] max-lg:justify-center">
            <Button to="/explorar" size="lg">
              <Ticket /> Ver las rifas abiertas
            </Button>
            <Button to="/organizar" size="lg" variant="vidrio">
              <Sparkles /> Organizar una rifa <ArrowRight />
            </Button>
          </div>
          <dl className="escalonado mt-7 grid max-w-xl grid-cols-3 gap-2.5 max-lg:mx-auto">
            {cifras.map(([Icono, nombre, valor, color]) => (
              <div
                key={nombre}
                className="flex flex-col-reverse justify-end rounded-2xl border border-white/15 bg-white/8 p-3 backdrop-blur-sm transition hover:-translate-y-1 hover:bg-white/15"
              >
                <dt className="text-xs text-white/80">{nombre}</dt>
                <dd className="flex items-center gap-2 font-titulo text-2xl font-extrabold max-lg:justify-center sm:text-3xl">
                  <span
                    className={`flex size-8 items-center justify-center rounded-lg text-tinta max-sm:hidden ${color}`}
                  >
                    <Icono className="size-4" aria-hidden="true" />
                  </span>
                  <Contador valor={valor ?? '—'} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <Bolillero rifas={rifas} />
      </div>
    </section>
  );
}
