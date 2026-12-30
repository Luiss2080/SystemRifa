import { useState } from 'react';
import { ArrowRight, HeartHandshake } from 'lucide-react';
import { TEMAS_CAUSA, temaCausa } from '../../datos/causas.js';
import { TarjetaCausa } from '../causas/TarjetaCausa.jsx';
import { Button } from '../ui/Button.jsx';
import { Carrusel } from '../ui/Carrusel.jsx';
import { Fichas } from '../ui/Fichas.jsx';
import { Titulo } from '../ui/Titulo.jsx';

/** Causas de la plataforma, filtradas por tema. */
export function CausasInicio({ causas }) {
  const [tema, setTema] = useState('todas');
  const presentes = TEMAS_CAUSA.filter(({ id }) => causas.some((c) => temaCausa(c).id === id));
  const visibles = causas.filter((c) => tema === 'todas' || temaCausa(c).id === tema);

  return (
    <section className="tono-petroleo seccion">
      <Titulo
        etiqueta="Causas solidarias"
        icon={HeartHandshake}
        titulo="Tu aporte llega a"
        resalte="historias reales"
        texto="Cada rifa está ligada a una causa. Aquí ves su meta y lo recaudado con pagos verificados."
      />
      <div className="revelar mt-6">
        <Fichas
          etiqueta="Tema de la causa"
          fichas={[
            { id: 'todas', texto: 'Todas', icon: HeartHandshake },
            ...presentes.map(({ id, texto, icono }) => ({ id, texto, icon: icono })),
          ]}
          activa={tema}
          onChange={setTema}
        />
        <div key={tema} className="mt-5 animate-aparecer">
          <Carrusel etiqueta="Causas">
            {visibles.map((causa) => (
              <TarjetaCausa key={causa.causaId} causa={causa} />
            ))}
          </Carrusel>
        </div>
        <div className="mt-4 text-center">
          <Button to="/causas">
            Conocer todas las causas <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  );
}
