import { useState } from 'react';
import { CircleHelp, CreditCard, Megaphone, MessageCircle, Search, SearchX, Ticket, Trophy } from 'lucide-react';
import { LogoWhatsApp } from '../components/asistente/LogoWhatsApp.jsx';
import { Llamado } from '../components/paginas/Llamado.jsx';
import { MitoVerdad } from '../components/paginas/MitoVerdad.jsx';
import { Acordeon } from '../components/ui/Acordeon.jsx';
import { Button } from '../components/ui/Button.jsx';
import { EmptyState } from '../components/ui/Feedback.jsx';
import { Fichas } from '../components/ui/Fichas.jsx';
import { Input } from '../components/ui/Input.jsx';
import { Portada } from '../components/ui/Portada.jsx';
import { Titulo } from '../components/ui/Titulo.jsx';
import { fotoCausa } from '../datos/fotos.js';
import { PREGUNTAS } from '../datos/preguntas.js';
import { useAjustes } from '../hooks/useAjustes.js';
import { sinTildes } from '../utils/format.js';

const TEMAS = [
  { id: 'todas', texto: 'Todas', icon: CircleHelp },
  { id: 'reservas', texto: 'Reservas', icon: Ticket },
  { id: 'pagos', texto: 'Pagos', icon: CreditCard },
  { id: 'sorteos', texto: 'Sorteos', icon: Trophy },
  { id: 'organizar', texto: 'Organizar', icon: Megaphone },
];

const abrirAsistente = () => window.dispatchEvent(new CustomEvent('open-help-widget'));

export function PreguntasFrecuentesPage() {
  const { enlaceWhatsApp } = useAjustes();
  const [tema, setTema] = useState('todas');
  const [busqueda, setBusqueda] = useState('');
  const texto = sinTildes(busqueda);
  const visibles = PREGUNTAS.filter(
    (p) =>
      (tema === 'todas' || p.tema === tema) &&
      sinTildes(`${p.pregunta} ${p.respuesta}`).includes(texto)
  );

  const mitad = Math.ceil(visibles.length / 2);

  return (
    <>
      <Portada
        titulo="Pregunta sin miedo,"
        resalte="respondemos claro"
        miga="Preguntas frecuentes"
        icon={CircleHelp}
        foto={fotoCausa('animales')}
        texto="Reservas, pagos, sorteos y campañas, explicados en pocas líneas."
      />

      <section className="tono-verde seccion">
        <Titulo etiqueta="Respuestas" icon={Search} titulo="Encuentra" resalte="lo que buscas" />
        <div className="revelar mt-6 space-y-5">
          <Fichas
            etiqueta="Tema"
            fichas={TEMAS.map((t) => ({
              ...t,
              cantidad: PREGUNTAS.filter((p) => t.id === 'todas' || p.tema === t.id).length,
            }))}
            activa={tema}
            onChange={setTema}
          />
          <Input
            id="buscar-pregunta"
            type="search"
            icon={Search}
            aria-label="Buscar una pregunta"
            placeholder="Escribe una palabra: reserva, QR, premio…"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="shadow-lg"
          />
          {visibles.length > 0 ? (
            <div key={`${tema}-${texto}`} className="grid items-start gap-2.5 lg:grid-cols-2">
              <Acordeon items={visibles.slice(0, mitad)} />
              <div className="space-y-2.5">
                {visibles.length > 1 && <Acordeon items={visibles.slice(mitad)} />}
                {visibles.length % 2 === 1 && (
                  <button
                    type="button"
                    onClick={abrirAsistente}
                    className="flex w-full items-center justify-center gap-3 rounded-2xl bg-ambar p-3.5 font-extrabold text-tinta shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                  >
                    <MessageCircle className="size-5" aria-hidden="true" /> ¿Otra duda? Pregúntale a Boli
                  </button>
                )}
              </div>
            </div>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No encontramos esa pregunta"
              description="Prueba con otra palabra o consúltale a Boli."
              action={<Button onClick={abrirAsistente}>Preguntar a Boli</Button>}
            />
          )}
        </div>
      </section>

      <MitoVerdad />
      <Llamado
        titulo="¿No está"
        resalte="tu pregunta?"
        texto="Boli responde al instante. Para un caso puntual, escríbenos por WhatsApp."
        acciones={[
          { texto: 'Preguntar a Boli', onClick: abrirAsistente, icon: MessageCircle },
          { texto: 'WhatsApp', href: enlaceWhatsApp(), target: '_blank', rel: 'noreferrer', icon: LogoWhatsApp },
        ]}
      />
    </>
  );
}
