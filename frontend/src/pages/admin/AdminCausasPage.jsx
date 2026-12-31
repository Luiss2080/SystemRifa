import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ExternalLink, Eye, Gift, HeartHandshake, Pencil, PiggyBank, Plus, Settings2, Target, Trash2, TrendingUp, Wallet } from 'lucide-react';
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
import { formatearBs, formatearMonto, parteDe, sinTildes, sumarMontosBs } from '../../utils/format.js';
import { Identidad } from '../../components/ui/Identidad.jsx';
import { useEstadoUrl } from '../../hooks/useEstadoUrl.js';
import { FichaCausa } from '../../components/admin/FichaCausa.jsx';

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
  const [filtros, setFiltros] = useEstadoUrl(INICIAL);
  const [viendo, setViendo] = useState(null);
  const [editando, setEditando] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);
  const [ocupado, ejecutar] = useAccion([['causas-publicas'], ['reporte-causas']]);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['causas-publicas'],
    queryFn: getCausasPublicas,
  });
  const causas = useMemo(() => data?.items ?? [], [data]);
  const filtrar = (campo) => (valor) => setFiltros((f) => ({ ...f, [campo]: valor }));

  const { visibles, conteos } = useMemo(() => {
    const texto = sinTildes(filtros.texto);
    const base = causas.filter(
      (c) =>
        sinTildes(`${c.nombre} ${c.descripcion}`).includes(texto) &&
        (filtros.rifas === 'todas' || (filtros.rifas === 'con') === c.rifasCount > 0)
    );
    const de = (tema) => base.filter((c) => tema === 'todos' || temaCausa(c).id === tema);
    return {
      visibles: de(filtros.tema).sort(ORDENES[filtros.orden] ?? ORDENES.recientes),
      conteos: Object.fromEntries(['todos', 'otras', ...TEMAS_CAUSA.map(({ id }) => id)].map((id) => [id, de(id).length])),
    };
  }, [causas, filtros]);

  async function eliminar() {
    const listo = await ejecutar(() => eliminarCausaApi(aEliminar.causaId), { exito: ['Causa eliminada'] });
    if (listo) setAEliminar(null);
  }

  const meta = sumarMontosBs(causas.map((c) => c.meta));
  const recaudado = sumarMontosBs(causas.map((c) => c.recaudado));
  const reunidas = causas.filter((c) => avance(c) >= 100).length;
  const conMeta = causas.filter((c) => Number(c.meta) > 0);
  const deMetas = Number(sumarMontosBs(conMeta.map((c) => Math.min(c.recaudado, c.meta))));
  const conRifas = causas.filter((c) => c.rifasCount > 0).length;

  const columnas = [
    {
      key: 'nombre',
      label: 'Causa',
      icon: HeartHandshake,
      csv: (c) => c.nombre,
      render: (c) => {
        const { icono, texto, acento } = temaCausa(c);
        return <Identidad icono={icono} titulo={c.nombre} apoyo={texto} acento={acento} ancho="lg" />;
      },
    },
    {
      key: 'meta',
      label: 'Meta',
      icon: Target,
      csv: (c) => (c.meta ? formatearMonto(c.meta) : 'Sin meta'),
      cellClassName: 'whitespace-nowrap tabular-nums',
      render: (c) => (c.meta ? formatearBs(c.meta) : '—'),
    },
    {
      key: 'recaudado',
      label: 'Recaudado',
      icon: Wallet,
      csv: (c) => formatearMonto(c.recaudado),
      cellClassName: 'whitespace-nowrap tabular-nums',
      render: (c) => <strong className="text-verde-oscuro">{formatearBs(c.recaudado)}</strong>,
    },
    {
      key: 'avance',
      label: 'Avance',
      icon: TrendingUp,
      csv: (c) => (c.meta ? `${Math.round(avance(c))} %` : 'Sin meta'),
      render: (c) => <Avance porcentaje={avance(c)} />,
    },
    {
      key: 'rifas',
      label: 'Rifas',
      icon: Gift,
      csv: (c) => c.rifasCount,
      render: (c) => <strong className="tabular-nums">{c.rifasCount}</strong>,
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (c) => (
        <RowActions>
          <RowActionButton
            icon={Eye}
            title={`Ver ${c.nombre}`}
            tone="view"
            onClick={() => setViendo(c)}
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
          { label: 'Causas', value: causas.length, icon: HeartHandshake, trendText: 'En la web', texto: `${reunidas} ya ${reunidas === 1 ? 'reunió' : 'reunieron'} su meta`, parte: parteDe(reunidas, conMeta.length) },
          { label: 'Suma de metas', value: formatearBs(meta), icon: Target, trendText: `${conMeta.length} con meta`, texto: `de ${causas.length} causas`, parte: parteDe(conMeta.length, causas.length) },
          { label: 'Recaudado', value: formatearBs(recaudado), icon: PiggyBank, trendText: 'Pagos confirmados', texto: 'Avance de todas las metas', parte: parteDe(deMetas, Number(meta)) },
          { label: 'Con rifas', value: conRifas, icon: Gift, trendText: `de ${causas.length} causas`, texto: 'Tienen al menos una campaña', parte: parteDe(conRifas, causas.length) },
        ]}
      />
      <PanelFilterBar
        conteos={conteos}
        csv={{ nombre: 'causas', columnas, filas: visibles }}
        searchValue={filtros.texto}
        onSearchChange={filtrar('texto')}
        searchPlaceholder="Buscar por nombre o descripción…"
        hasActiveFilters={filtros !== INICIAL}
        onResetFilters={() => setFiltros(INICIAL)}
        selects={[
          {
            label: 'Tema',
            pestana: true,
            value: filtros.tema,
            onChange: filtrar('tema'),
            options: [
              { value: 'todos', label: 'Todos' },
              ...TEMAS_CAUSA.map(({ id, texto }) => ({ value: id, label: texto })),
              { value: 'otras', label: 'Solidaridad' },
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
            label: 'Ordenar por',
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

      {viendo && (
        <FichaCausa
          causa={viendo}
          onClose={() => setViendo(null)}
          onEditar={() => {
            setEditando(viendo);
            setViendo(null);
          }}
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
        datos={[
          [HeartHandshake, 'Causa', aEliminar?.nombre],
          [Target, 'Meta', aEliminar?.meta ? formatearBs(aEliminar.meta) : 'Sin meta'],
          [Gift, 'Rifas', aEliminar?.rifasCount ?? 0],
        ]}
      />
    </>
  );
}
