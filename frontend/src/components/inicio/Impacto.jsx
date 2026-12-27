import { ArrowRight, Coins, HeartHandshake, Ticket, Trophy, Users } from 'lucide-react';
import { fotoCausa, FOTOS } from '../../datos/fotos.js';
import { formatearBs, sumarMontosBs } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Contador } from '../ui/Contador.jsx';
import { Titulo } from '../ui/Titulo.jsx';

/** Mosaico desigual de fotos y cifras reales de la plataforma. */
export function Impacto({ metricas, causas }) {
  const recaudado = formatearBs(sumarMontosBs(causas.map((c) => c.recaudado)));
  return (
    <section className="tono-verde seccion">
      <div className="grid grid-cols-2 gap-3 lg:auto-rows-[9rem] lg:grid-cols-6">
        <div className="col-span-2 flex flex-col justify-center max-lg:pb-2 lg:col-span-3 lg:row-span-2">
          <Titulo
            izquierda
            etiqueta="Impacto"
            icon={HeartHandshake}
            titulo="Lo que ya"
            resalte="logramos juntos"
            texto="Cifras de esta plataforma, contadas con pagos verificados."
          >
            <Button to="/causas">
              Ver las causas <ArrowRight />
            </Button>
          </Titulo>
        </div>
        <Foto src={fotoCausa('alimento')} className="col-span-2 lg:col-span-3" />
        <Cifra
          icon={Ticket}
          valor={metricas.ticketsVendidosTotal}
          nombre="números vendidos"
          className="acento-ambar entra-zoom"
        />
        <Cifra
          icon={HeartHandshake}
          valor={metricas.causasActivas}
          nombre="causas publicadas"
          className="acento-petroleo entra-zoom lg:col-span-2"
        />
        <Foto src={fotoCausa('educacion')} className="lg:row-span-2" />
        <Cifra
          icon={Coins}
          valor={recaudado}
          nombre="recaudados para las causas"
          className="acento-petroleo max-lg:col-span-2 max-lg:order-last lg:col-span-2"
        />
        <Foto src={FOTOS.voluntarios} className="max-lg:hidden lg:col-span-3" />
        <Foto src={fotoCausa('animales')} className="lg:col-span-2" />
        <Cifra
          icon={Trophy}
          valor={metricas.premiosEntregados}
          nombre="premios entregados"
          className="acento-ambar entra-derecha"
        />
        <Cifra
          icon={Users}
          valor={metricas.participantesActivos}
          nombre="personas con cuenta"
          className="acento-verde entra-izquierda lg:col-span-2"
        />
      </div>
    </section>
  );
}

function Foto({ src, className }) {
  return (
    <span
      className={`revelar group h-36 overflow-hidden rounded-3xl shadow-lg shadow-tinta/15 lg:h-full ${className}`}
      aria-hidden="true"
    >
      <img
        src={src}
        alt=""
        loading="lazy"
        className="size-full object-cover transition duration-700 group-hover:scale-110 group-hover:rotate-1"
      />
    </span>
  );
}

function Cifra({ icon: Icono, valor, nombre, className }) {
  return (
    <p
      className={`revelar foco brillo relative flex h-36 flex-col justify-center overflow-hidden rounded-3xl bg-(--acento) p-4 text-(--sobre-acento) shadow-lg shadow-tinta/15 lg:h-full ${className}`}
    >
      <Icono className="absolute -right-4 -bottom-5 size-24 -rotate-12 opacity-20" aria-hidden="true" />
      <strong className="font-titulo text-3xl leading-none font-extrabold sm:text-4xl">
        <Contador valor={valor} />
      </strong>
      <span className="mt-1.5 text-sm font-bold">{nombre}</span>
    </p>
  );
}
