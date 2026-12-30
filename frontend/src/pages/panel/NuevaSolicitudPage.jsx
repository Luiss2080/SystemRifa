import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarClock,
  CalendarDays,
  FilePlus2,
  FolderKanban,
  Hash,
  HeartHandshake,
  Megaphone,
  Send,
  Ticket,
} from 'lucide-react';
import { Datos } from '../../components/panel/Datos.jsx';
import { PanelCard, PanelHero } from '../../components/panel/PanelKit.jsx';
import {
  CamposCampana,
  CamposFechas,
  CamposNumeros,
} from '../../components/solicitudes/CamposRifa.jsx';
import {
  aCuerpo,
  duracion,
  revisar,
  valoresIniciales,
} from '../../components/solicitudes/formulario.js';
import { SelectorCausa } from '../../components/solicitudes/SelectorCausa.jsx';
import { VistaPrevia } from '../../components/solicitudes/VistaPrevia.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { StepIndicator } from '../../components/ui/Stepper.jsx';
import { crearSolicitudApi } from '../../features/panel/panelApi.js';
import { getCausasPublicas } from '../../features/rifas/publicApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearBs, formatearFecha } from '../../utils/format.js';

const PASOS = [
  { label: 'Campaña', hint: 'Nombre y causa', icono: Megaphone, campos: ['nombre'] },
  {
    label: 'Números y fechas',
    hint: 'Precio, cantidad y cierre',
    icono: Ticket,
    campos: ['precioTicket', 'cantidadTickets', 'fechaInicio', 'fechaFin'],
  },
  { label: 'Revisión', hint: 'Confirma y envía', icono: Send, campos: [] },
];

const DESPUES = [
  'Administración revisa tu propuesta.',
  'Si hay tarifa de publicación, la pagas y se confirma.',
  'Al aprobarse, cargas los premios y empieza la venta.',
];

const CLAVES = [['mis-solicitudes'], ['admin-solicitudes'], ['contador', 'solicitudes']];

export function NuevaSolicitudPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => valoresIniciales());
  const [paso, setPaso] = useState(0);
  const [mostrarErrores, setMostrarErrores] = useState(false);
  const [enviando, ejecutar] = useAccion(CLAVES);
  const { data } = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });

  const causas = data?.items ?? [];
  const causa = causas.find(({ causaId }) => String(causaId) === form.causaId);
  const errores = revisar(form);
  const { label, hint, icono, campos } = PASOS[paso];
  const ultimo = paso === PASOS.length - 1;
  const cambiar = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));
  const grupo = { form, cambiar, errores: mostrarErrores ? errores : {} };

  function irA(nuevo) {
    setPaso(nuevo);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function continuar(e) {
    e.preventDefault();
    if (campos.some((campo) => errores[campo])) {
      setMostrarErrores(true);
      return;
    }
    setMostrarErrores(false);
    if (!ultimo) {
      irA(paso + 1);
      return;
    }
    const lista = await ejecutar(() => crearSolicitudApi(aCuerpo(form)), {
      exito: ['Solicitud enviada', 'Administración la revisará y te avisará en tu cuenta.'],
      error: 'No se pudo enviar la solicitud',
    });
    if (lista) navigate('/solicitudes/mias');
  }

  return (
    <>
      <PanelHero
        icon={FilePlus2}
        sobre="Campañas"
        title="Propón una"
        resalte="nueva rifa"
        subtitle="Completa tres pasos y mira cómo quedará publicada."
        actions={
          <Button to="/solicitudes/mias" variant="vidrio" size="sm">
            <FolderKanban /> Mis solicitudes
          </Button>
        }
      />
      <StepIndicator steps={PASOS} currentStep={paso} />
      <div className="grid gap-3 lg:grid-cols-[1.45fr_1fr]">
        <form onSubmit={continuar} noValidate className="flex min-w-0">
          <PanelCard
            icon={icono}
            title={label}
            subtitle={hint}
            accent="verde"
            className="min-w-0 flex-1"
          >
            <div key={paso} className="flex-1 animate-asomar space-y-4">
              {paso === 0 && (
                <>
                  <CamposCampana {...grupo} />
                  <SelectorCausa
                    causas={causas}
                    valor={form.causaId}
                    onChange={(id) => cambiar('causaId', id)}
                  />
                </>
              )}
              {paso === 1 && (
                <>
                  <CamposNumeros {...grupo} />
                  <CamposFechas {...grupo} />
                  <p className="rounded-xl bg-(--acento)/12 p-3 text-sm text-tinta/80">
                    Las horas son de Bolivia. Podrás sortear cuando llegue el cierre, o antes si se
                    venden todos los números.
                  </p>
                </>
              )}
              {ultimo && (
                <>
                  <Datos
                    datos={[
                      [Megaphone, 'Rifa', form.nombre],
                      [HeartHandshake, 'Causa', causa?.nombre ?? 'Sin causa asignada'],
                      [Banknote, 'Cada número', formatearBs(form.precioTicket)],
                      [Hash, 'Cantidad de números', form.cantidadTickets],
                      [CalendarDays, 'Inicio', formatearFecha(aCuerpo(form).fechaInicio)],
                      [
                        CalendarClock,
                        `Cierre (${duracion(form)})`,
                        formatearFecha(aCuerpo(form).fechaFin),
                      ],
                    ]}
                  />
                  <ol className="acento-ambar grid gap-2.5 text-sm sm:grid-cols-3">
                    {DESPUES.map((texto, i) => (
                      <li key={texto} className="rounded-2xl bg-(--acento)/15 p-3">
                        <span className="mb-2 flex size-7 items-center justify-center rounded-full bg-(--acento) text-xs font-extrabold">
                          {i + 1}
                        </span>
                        {texto}
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
            <div className="mt-4 flex items-center justify-between gap-2 border-t border-tinta/10 pt-4">
              <Button
                variant="secondary"
                onClick={() => (paso ? irA(paso - 1) : navigate('/solicitudes/mias'))}
              >
                <ArrowLeft /> {paso ? 'Atrás' : 'Cancelar'}
              </Button>
              <Button type="submit" loading={enviando}>
                {ultimo ? 'Enviar solicitud' : 'Continuar'} {ultimo ? <Send /> : <ArrowRight />}
              </Button>
            </div>
          </PanelCard>
        </form>
        <VistaPrevia form={form} causa={causa} />
      </div>
    </>
  );
}
