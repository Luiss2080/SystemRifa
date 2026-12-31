import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowRight, Clock, Keyboard, LifeBuoy, ListChecks, PenLine, SearchX } from 'lucide-react';
import { Boli } from '../../components/asistente/Boli.jsx';
import { FormularioConsulta } from '../../components/atencion/FormularioConsulta.jsx';
import { MisConsultas } from '../../components/atencion/MisConsultas.jsx';
import { colorPanel } from '../../components/panel/colores.js';
import { PanelCard, PanelFilterBar, PanelHero } from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { EmptyState } from '../../components/ui/Feedback.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { ATAJOS, GRUPOS, GUIAS } from '../../datos/ayuda.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { sinTildes } from '../../utils/format.js';
import { useEstadoUrl } from '../../hooks/useEstadoUrl.js';

const INICIAL = { grupo: 'todas', texto: '' };
const grupoDe = (guia) => GRUPOS.find(({ id }) => id === guia.grupo);

/** Centro de ayuda: guías según los permisos, atajos y consultas propias. */
export function AyudaPage() {
  const { tieneAlgunPermiso } = useAuth();
  const { hash } = useLocation();
  const [filtros, setFiltros] = useEstadoUrl(INICIAL);
  const { grupo, texto } = filtros;
  const [guia, setGuia] = useState(null);
  const [escribiendo, setEscribiendo] = useState(false);

  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  const propias = GUIAS.filter(({ permiso }) => !permiso || tieneAlgunPermiso(permiso));
  const busqueda = sinTildes(texto);
  const visibles = propias.filter(
    (g) =>
      (grupo === 'todas' || g.grupo === grupo) &&
      sinTildes(`${g.titulo} ${g.resumen} ${g.pasos.join(' ')}`).includes(busqueda)
  );
  const fichas = GRUPOS.map((g) => ({
    ...g,
    cantidad: propias.filter((p) => p.grupo === g.id).length,
  })).filter(({ cantidad }) => cantidad > 0);

  return (
    <>
      <PanelHero
        icon={LifeBuoy}
        title="Centro de"
        resalte="ayuda"
        subtitle="Guías cortas de lo que puedes hacer con tu cuenta, paso a paso."
        actions={
          <Button variant="amber" onClick={() => setEscribiendo(true)}>
            <PenLine /> Escribir una consulta
          </Button>
        }
      >
        <Boli className="size-16 animate-flotar max-lg:hidden" saluda />
      </PanelHero>

      <PanelFilterBar
        searchValue={texto}
        onSearchChange={(valor) => setFiltros((f) => ({ ...f, texto: valor }))}
        searchPlaceholder="¿Qué necesitas hacer? Reservar, pagar, sorteo…"
        hasActiveFilters={Boolean(texto || grupo !== 'todas')}
        onResetFilters={() => setFiltros(INICIAL)}
        conteos={Object.fromEntries([['todas', propias.length], ...fichas.map((g) => [g.id, g.cantidad])])}
        selects={[
          {
            label: 'Tema',
            pestana: true,
            value: grupo,
            onChange: (valor) => setFiltros((f) => ({ ...f, grupo: valor })),
            options: [{ value: 'todas', label: 'Todas' }, ...fichas.map((g) => ({ value: g.id, label: g.texto }))],
          },
        ]}
      />

      {visibles.length > 0 ? (
        <ul
          key={grupo}
          className="escalonado flex flex-wrap gap-3"
        >
          {visibles.map((g) => (
            <li key={g.titulo} className="min-w-0 flex-[1_1_17rem]">
              <TarjetaGuia guia={g} onAbrir={() => setGuia(g)} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={SearchX}
          title="No hay una guía con esas palabras"
          description="Prueba con otra búsqueda o escríbenos y te ayudamos."
          action={<Button onClick={() => setEscribiendo(true)}>Escribir una consulta</Button>}
        />
      )}

      <div id="mis-consultas" className="grid scroll-mt-24 gap-3 lg:grid-cols-[1.5fr_1fr]">
        <MisConsultas onEscribir={() => setEscribiendo(true)} />
        <PanelCard icon={Keyboard} title="Atajos de teclado" subtitle="Para moverte más rápido" accent="ambar">
          <ul className="flex flex-1 flex-col justify-around gap-2">
            {ATAJOS.map(([teclas, accion]) => (
              <li key={accion} className="flex items-center gap-3 rounded-xl bg-(--acento)/12 px-3 py-2.5">
                <span className="flex w-24 shrink-0 gap-1">
                  {teclas.map((tecla) => (
                    <kbd
                      key={tecla}
                      className="rounded-lg border border-b-3 border-tinta/20 bg-white px-2 py-0.5 text-xs font-extrabold"
                    >
                      {tecla}
                    </kbd>
                  ))}
                </span>
                <span className="text-sm">{accion}</span>
              </li>
            ))}
          </ul>
        </PanelCard>
      </div>

      <VentanaGuia guia={guia} onClose={() => setGuia(null)} />
      <Modal
        open={escribiendo}
        onClose={() => setEscribiendo(false)}
        icon={PenLine}
        badge="Consulta"
        title="Cuéntanos qué necesitas"
        description="Queda guardada en tu cuenta para que sigas su estado."
        maxWidth="max-w-2xl"
        datos={[
          [Clock, 'Atención', 'Por orden de llegada'],
          [LifeBuoy, 'Su estado', 'En «Mis consultas», aquí abajo'],
        ]}
      >
        <FormularioConsulta motivoInicial="otro" />
      </Modal>
    </>
  );
}

function TarjetaGuia({ guia, onAbrir }) {
  const { titulo, resumen, pasos, icono: Icono } = guia;
  const color = colorPanel(grupoDe(guia).color);
  return (
    <button
      type="button"
      onClick={onAbrir}
      className={`group flex h-full w-full items-start gap-3 rounded-2xl border border-b-[3px] border-tinta/10 bg-white p-4 text-left shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg ${color.borde}`}
    >
      <span
        className={`flex size-11 shrink-0 items-center justify-center rounded-xl transition duration-300 group-hover:scale-110 group-hover:-rotate-6 ${color.icono}`}
      >
        <Icono className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block text-sm">{titulo}</strong>
        <span className="block text-xs text-tinta/70">{resumen}</span>
        <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${color.suave}`}>
          {pasos.length} pasos
          <ArrowRight className="size-3 transition group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </span>
    </button>
  );
}

function VentanaGuia({ guia, onClose }) {
  const color = guia ? grupoDe(guia).color : 'verde';
  return (
    <Modal
      open={Boolean(guia)}
      onClose={onClose}
      icon={guia?.icono}
      badge="Guía"
      title={guia?.titulo}
      description={guia?.resumen}
      maxWidth="max-w-lg"
      tone={color === 'ambar' ? 'amber' : color === 'verde' ? 'verde' : 'emerald'}
      datos={[[ListChecks, 'Pasos', guia?.pasos.length ?? 0]]}
      footer={
        <Button size="sm" to={guia?.enlace.to}>
          {guia?.enlace.texto} <ArrowRight />
        </Button>
      }
    >
      <ol className="escalonado space-y-2.5">
        {guia?.pasos.map((paso, i) => (
          <li key={paso} className="flex items-start gap-3 rounded-2xl bg-petroleo/8 p-3 text-sm">
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full font-titulo font-extrabold ${colorPanel(color).icono}`}
            >
              {i + 1}
            </span>
            <span className="pt-1.5">{paso}</span>
          </li>
        ))}
      </ol>
    </Modal>
  );
}
