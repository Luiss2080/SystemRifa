import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Clock, Download, Eye, Gift, ShieldCheck, SlidersHorizontal, Ticket, Trophy, UserRound, Users, Wallet } from 'lucide-react';
import { exportarCsv } from '../../components/admin/exportarCsv.js';
import { ParticipanteModal } from '../../components/organizador/ParticipanteModal.jsx';
import { PanelFilterBar, PanelHero, PanelKpiGrid, RowActionButton, RowActions } from '../../components/panel/PanelKit.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { getParticipantesApi } from '../../features/panel/panelApi.js';
import { useFiltros } from '../../hooks/useFiltros.js';
import { formatearBs, formatearMonto, formatearFechaCorta, sumarMontosBs, tiempoRestante } from '../../utils/format.js';

const FILTROS = [
  {
    label: 'Situación',
    options: [
      { value: '', label: 'Todas' },
      { value: 'pago', label: 'Con números pagados' },
      { value: 'reserva', label: 'Con reservas' },
      { value: 'premio', label: 'Con premio' },
    ],
    cumple: (p, v) =>
      ({ pago: p.vendidos > 0, reserva: p.reservados > 0, premio: p.premios.length > 0 })[v],
  },
];
const ORDENES = [
  { value: 'aporte', label: 'Mayor aporte' },
  {
    value: 'numeros',
    label: 'Más números',
    comparar: (a, b) => b.vendidos + b.reservados - a.vendidos - a.reservados,
  },
  { value: 'alias', label: 'Alias', comparar: (a, b) => a.alias.localeCompare(b.alias, 'es') },
];
const campos = (p) => [p.alias, p.contacto?.nombre, ...p.rifas.map((r) => r.nombre)];
/** Un mismo número puede repetirse en varias rifas: cada grupo lleva el nombre de la suya. */
const numerosDe = (p, tipo) =>
  p.rifas
    .filter((r) => r[tipo].length)
    .map((r) => `${r.nombre}: ${r[tipo].join(', ')}`)
    .join(' | ');

const COLUMNAS = [
  {
    key: 'alias',
    label: 'Participante',
    icon: UserRound,
    render: (p) => (
      <>
        <p className="font-extrabold">@{p.alias}</p>
        {p.contacto && <p className="text-xs text-tinta/65">{p.contacto.nombre}</p>}
      </>
    ),
  },
  {
    key: 'rifas',
    label: 'Rifas',
    icon: Gift,
    render: (p) => (
      <p className="mx-auto max-w-60 truncate text-xs" title={p.rifas.map((r) => r.nombre).join(', ')}>
        {p.rifas.length > 1 && <strong>{p.rifas.length}: </strong>}
        {p.rifas.map((r) => r.nombre).join(', ')}
      </p>
    ),
  },
  {
    key: 'numeros',
    label: 'Pagados',
    icon: Ticket,
    render: (p) => <strong className="tabular-nums">{p.vendidos}</strong>,
  },
  {
    key: 'reservas',
    label: 'Reservas',
    icon: Clock,
    render: (p) => {
      if (!p.reservados) return <span className="text-tinta/50">—</span>;
      const restante = p.venceReserva && tiempoRestante(p.venceReserva);
      return (
        <Badge color="amber">
          {p.reservados} {!restante && '· pago por verificar'}
          {restante && (restante === 'Cerrada' ? '· vencida' : `· vence en ${restante}`)}
        </Badge>
      );
    },
  },
  {
    key: 'aporte',
    label: 'Aporte',
    icon: Wallet,
    cellClassName: 'whitespace-nowrap tabular-nums',
    render: (p) => (
      <>
        <strong className="text-verde-oscuro">{formatearBs(p.aporte)}</strong>
        {p.ultimoPago && (
          <span className="block text-xs text-tinta/65">{formatearFechaCorta(p.ultimoPago)}</span>
        )}
      </>
    ),
  },
  {
    key: 'premio',
    label: 'Premio',
    icon: Trophy,
    render: (p) =>
      p.premios.length ? (
        <Badge color={p.premios.every((x) => x.entregado) ? 'emerald' : 'amber'}>
          {p.premios.length === 1 ? p.premios[0].nombre : `Ganó ${p.premios.length} premios`}
        </Badge>
      ) : (
        <span className="text-tinta/50">—</span>
      ),
  },
];

const CSV = [
  ['Alias', (p) => p.alias],
  ['Nombre', (p) => p.contacto?.nombre],
  ['Teléfono', (p) => p.contacto?.telefono],
  ['Rifas', (p) => p.rifas.map((r) => r.nombre).join(', ')],
  ['Números pagados', (p) => numerosDe(p, 'vendidos')],
  ['Números reservados', (p) => numerosDe(p, 'reservados')],
  ['Aporte confirmado (Bs)', (p) => formatearMonto(p.aporte)],
  ['Premios', (p) => p.premios.map((x) => x.nombre).join(', ')],
];

export function ParticipantesPage() {
  const { esAdmin } = useAuth();
  const [parametros, setParametros] = useSearchParams();
  const rifaId = Number(parametros.get('rifa')) || '';
  const [persona, setPersona] = useState(null);

  const todos = useQuery({
    queryKey: ['gestion', 'participantes', ''],
    queryFn: () => getParticipantesApi(),
  });
  const consulta = useQuery({
    queryKey: ['gestion', 'participantes', rifaId],
    queryFn: () => getParticipantesApi(rifaId ? { rifaId } : undefined),
  });
  const items = consulta.data?.items;
  const { visibles, barra } = useFiltros(items, { campos, filtros: FILTROS, ordenes: ORDENES });

  const rifas = useMemo(() => {
    const mapa = new Map(
      (todos.data?.items ?? []).flatMap((p) => p.rifas.map((r) => [r.rifaId, r.nombre]))
    );
    return [
      { value: '', label: 'Todas las rifas' },
      ...[...mapa].map(([value, label]) => ({ value, label })),
    ];
  }, [todos.data]);

  if (consulta.isError) return <ErrorState onRetry={consulta.refetch} />;

  const lista = items ?? [];
  const suma = (campo) => lista.reduce((n, p) => n + p[campo], 0);
  const porVencer = lista.filter((p) => p.venceReserva).length;
  const elegirRifa = (valor) => setParametros(valor ? { rifa: valor } : {}, { replace: true });
  const columnas = [
    ...COLUMNAS,
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (p) => (
        <RowActions>
          <RowActionButton
            icon={Eye}
            label="Ver números"
            title={`Ver los números de @${p.alias}`}
            tone="view"
            onClick={() => setPersona(p)}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={Users}
        sobre="Campañas"
        title="Participantes"
        resalte={esAdmin ? 'de las rifas' : 'de tus rifas'}
        subtitle="Quiénes compraron, cuánto aportaron y qué reservas falta pagar."
        actions={
          <Button
            variant="amber"
            size="sm"
            disabled={!visibles.length}
            onClick={() => exportarCsv('participantes', CSV, visibles)}
          >
            <Download /> Exportar CSV
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Participantes', value: lista.length, icon: Users, trendText: 'Con pagos o reservas' },
          { label: 'Números pagados', value: suma('vendidos'), icon: Ticket, trendText: 'Participan en el sorteo' },
          {
            label: 'Aporte confirmado',
            value: formatearBs(sumarMontosBs(lista.map((p) => p.aporte))),
            icon: Wallet,
            trendText: 'Pagos verificados',
          },
          {
            label: 'Reservas',
            value: suma('reservados'),
            icon: Clock,
            accent: porVencer ? 'rosa' : 'verde',
            trendText: porVencer ? `Personas con reservas sin pago: ${porVencer}` : 'Ninguna sin pago',
          },
        ]}
      />
      <PanelFilterBar
        {...barra}
        searchPlaceholder="Buscar por alias o rifa"
        hasActiveFilters={barra.hasActiveFilters || Boolean(rifaId)}
        onResetFilters={() => {
          barra.onResetFilters();
          elegirRifa('');
        }}
        selects={[
          { label: 'Rifa', value: rifaId, options: rifas, onChange: elegirRifa },
          ...barra.selects,
        ]}
      />
      {!esAdmin && (
        <p className="flex animate-aparecer items-center gap-2.5 rounded-2xl bg-petroleo px-4 py-3 text-sm font-semibold text-white">
          <ShieldCheck className="size-5 shrink-0 text-ambar" aria-hidden="true" />
          Ves el alias de cada persona. El nombre y el teléfono aparecen solo mientras tengas un
          premio por entregarle.
        </p>
      )}
      <DataTable
        title="Personas que participan"
        subtitle="Lo mismo que se exporta en el CSV"
        icon={Users}
        columns={columnas}
        data={visibles}
        loading={consulta.isPending}
        rowKey="usuarioId"
        clientPageSize={10}
        itemLabel={visibles.length === 1 ? 'persona' : 'personas'}
        emptyTitle="No hay participantes"
        emptyDescription="Aparecen aquí cuando alguien reserva o compra un número."
      />
      {persona && <ParticipanteModal persona={persona} onClose={() => setPersona(null)} />}
    </>
  );
}
