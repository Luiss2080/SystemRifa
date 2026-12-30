import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Gift, HeartHandshake, Pencil, PiggyBank, Plus, Settings2, Target, Trash2, TrendingUp, Wallet } from 'lucide-react';
import { Avance } from '../../components/admin/Avance.jsx';
import { CausaModal } from '../../components/admin/CausaModal.jsx';
import { useAccion } from '../../hooks/useAccion.js';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { ConfirmModal } from '../../components/ui/Modal.jsx';
import { TEMAS_CAUSA, temaCausa } from '../../datos/causas.js';
import { eliminarCausaApi } from '../../features/panel/panelApi.js';
import { getCausasPublicas } from '../../features/rifas/publicApi.js';
import { formatearBs, sinTildes, sumarMontosBs } from '../../utils/format.js';

const ORDENES = {
  recientes: (a, b) => b.causaId - a.causaId,
  recaudado: (a, b) => Number(b.recaudado) - Number(a.recaudado),
  meta: (a, b) => Number(b.meta || 0) - Number(a.meta || 0),
  rifas: (a, b) => b.rifasCount - a.rifasCount,
};
const INICIAL = { texto: '', tema: 'todos', rifas: 'todas', orden: 'recientes' };

const avance = ({ meta, recaudado }) =>
  Number(meta) > 0 ? (Number(recaudado) / Number(meta)) * 100 : null;
const enUso = ({ rifasCount, solicitudesCount }) => rifasCount > 0 || solicitudesCount > 0;

export function AdminCausasPage() {
  const navigate = useNavigate();
  const [filtros, setFiltros] = useState(INICIAL);
  const [editando, setEditando] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);
  const [ocupado, ejecutar] = useAccion([['causas-publicas'], ['reporte-causas']]);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['causas-publicas'],
    queryFn: getCausasPublicas,
  });
  const causas = useMemo(() => data?.items ?? [], [data]);
  const filtrar = (campo) => (valor) => setFiltros((f) => ({ ...f, [campo]: valor }));

  const visibles = useMemo(() => {
    const texto = sinTildes(filtros.texto);
    return causas
      .filter(
        (c) =>
          sinTildes(`${c.nombre} ${c.descripcion}`).includes(texto) &&
          (filtros.tema === 'todos' || temaCausa(c).id === filtros.tema) &&
          (filtros.rifas === 'todas' || (filtros.rifas === 'con') === c.rifasCount > 0)
      )
      .sort(ORDENES[filtros.orden]);
  }, [causas, filtros]);

  async function eliminar() {
    const listo = await ejecutar(() => eliminarCausaApi(aEliminar.causaId), { exito: ['Causa eliminada'] });
    if (listo) setAEliminar(null);
  }

  const meta = sumarMontosBs(causas.map((c) => c.meta));
  const recaudado = sumarMontosBs(causas.map((c) => c.recaudado));
  const conRifas = causas.filter((c) => c.rifasCount > 0).length;

  const columnas = [
    {
      key: 'nombre',
      label: 'Causa',
      icon: HeartHandshake,
      render: (c) => {
        const { icono: Icono, texto, acento } = temaCausa(c);
        return (
          <div className={`mx-auto flex w-72 items-center gap-3 text-left ${acento}`}>
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-(--acento) text-(--sobre-acento)">
              <Icono className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <strong className="block">{c.nombre}</strong>
              <span className="text-xs text-tinta/65">{texto}</span>
            </span>
          </div>
        );
      },
    },
    {
      key: 'meta',
      label: 'Meta',
      icon: Target,
      cellClassName: 'whitespace-nowrap tabular-nums',
      render: (c) => (c.meta ? formatearBs(c.meta) : '—'),
    },
    {
      key: 'recaudado',
      label: 'Recaudado',
      icon: Wallet,
      cellClassName: 'whitespace-nowrap tabular-nums',
      render: (c) => <strong className="text-verde-oscuro">{formatearBs(c.recaudado)}</strong>,
    },
    {
      key: 'avance',
      label: 'Avance',
      icon: TrendingUp,
      render: (c) => <Avance porcentaje={avance(c)} />,
    },
    {
      key: 'rifas',
      label: 'Rifas',
      icon: Gift,
      render: (c) => <strong className="tabular-nums">{c.rifasCount}</strong>,
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (c) => (
        <RowActions>
          <RowActionButton
            icon={ExternalLink}
            title={c.rifasCount ? 'Ver sus rifas en el catálogo' : 'Todavía no tiene rifas'}
            tone="view"
            disabled={!c.rifasCount}
            onClick={() => navigate(`/explorar?causaId=${c.causaId}`)}
          />
          <RowActionButton icon={Pencil} title="Editar causa" tone="edit" onClick={() => setEditando(c)} />
          <RowActionButton
            icon={Trash2}
            title={enUso(c) ? 'No se elimina: tiene rifas o solicitudes' : 'Eliminar causa'}
            tone="danger"
            disabled={enUso(c)}
            onClick={() => setAEliminar(c)}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={HeartHandshake}
        sobre="Operaciones"
        title="Causas"
        resalte="solidarias"
        subtitle="Define a quién apoya cada rifa y cuánto necesita reunir."
        actions={
          <Button variant="amber" onClick={() => setEditando({})}>
            <Plus /> Nueva causa
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          { label: 'Causas', value: causas.length, icon: HeartHandshake, trendText: 'Publicadas en la web' },
          { label: 'Suma de metas', value: formatearBs(meta), icon: Target, trendText: 'De todas las causas' },
          { label: 'Recaudado', value: formatearBs(recaudado), icon: PiggyBank, trendText: 'Pagos confirmados' },
          { label: 'Con rifas', value: conRifas, parte: causas.length ? conRifas / causas.length : 0, trendText: `de ${causas.length} causas` },
        ]}
      />
      <PanelFilterBar
        searchValue={filtros.texto}
        onSearchChange={filtrar('texto')}
        searchPlaceholder="Buscar por nombre o descripción…"
        hasActiveFilters={filtros !== INICIAL}
        onResetFilters={() => setFiltros(INICIAL)}
        selects={[
          {
            label: 'Tema',
            value: filtros.tema,
            onChange: filtrar('tema'),
            options: [
              { value: 'todos', label: 'Todos' },
              ...TEMAS_CAUSA.map(({ id, texto }) => ({ value: id, label: texto })),
            ],
          },
          {
            label: 'Rifas',
            value: filtros.rifas,
            onChange: filtrar('rifas'),
            options: [
              { value: 'todas', label: 'Todas' },
              { value: 'con', label: 'Con rifas' },
              { value: 'sin', label: 'Sin rifas' },
            ],
          },
          {
            label: 'Orden',
            value: filtros.orden,
            onChange: filtrar('orden'),
            options: [
              { value: 'recientes', label: 'Más recientes' },
              { value: 'recaudado', label: 'Más recaudado' },
              { value: 'meta', label: 'Meta más alta' },
              { value: 'rifas', label: 'Más rifas' },
            ],
          },
        ]}
      />
      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          title="Listado de causas"
          subtitle="Lo recaudado suma solo pagos confirmados"
          icon={HeartHandshake}
          columns={columnas}
          data={visibles}
          loading={isPending}
          rowKey="causaId"
          clientPageSize={8}
          itemLabel="causas"
          emptyTitle="No hay causas"
          emptyDescription="Crea una causa o prueba con otros filtros."
        />
      )}

      {editando && (
        <CausaModal
          causa={editando.causaId ? editando : null}
          onClose={() => setEditando(null)}
        />
      )}
      <ConfirmModal
        open={Boolean(aEliminar)}
        onClose={() => setAEliminar(null)}
        onConfirm={eliminar}
        loading={ocupado}
        title="Eliminar causa"
        message={`Se eliminará «${aEliminar?.nombre}» y dejará de verse en la web. No se puede deshacer.`}
        confirmText="Eliminar causa"
      />
    </>
  );
}
