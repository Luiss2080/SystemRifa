import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Eye, EyeOff, HandCoins, Newspaper, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { columnasNovedades } from '../../components/novedades/columnas.jsx';
import { EditorNovedad } from '../../components/novedades/EditorNovedad.jsx';
import { PanelFilterBar, PanelHero, PanelKpiGrid } from '../../components/panel/PanelKit.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { ConfirmModal } from '../../components/ui/Modal.jsx';
import { TIPOS_NOVEDAD } from '../../datos/novedades.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { actualizarNovedad, eliminarNovedad, getNovedadesGestion } from '../../features/novedades/novedadesApi.js';
import { getCausasPublicas } from '../../features/rifas/publicApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { useTotales } from '../../hooks/useListado.js';

const CLAVE = 'novedades-gestion';
const POR_PAGINA = 8;
const INICIAL = { tipo: '', causa: '', estado: '' };
const ESTADOS = ['PUBLICADA', 'OCULTA'];

export function NovedadesPanelPage() {
  const navigate = useNavigate();
  const { esAdmin } = useAuth();
  const [filtros, setFiltros] = useState(INICIAL);
  const [pagina, setPagina] = useState(1);
  const [editando, setEditando] = useState(null);
  const [aEliminar, setAEliminar] = useState(null);
  const [ocupado, ejecutar] = useAccion([['novedades'], [CLAVE]]);

  const params = {
    page: pagina,
    limit: POR_PAGINA,
    ...Object.fromEntries(Object.entries(filtros).filter(([, valor]) => valor)),
  };
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: [CLAVE, params],
    queryFn: () => getNovedadesGestion(params),
    placeholderData: keepPreviousData,
  });
  const entregas = useQuery({
    queryKey: [CLAVE, 'total', 'entregas'],
    queryFn: () => getNovedadesGestion({ limit: 1, tipo: 'ENTREGA' }),
  });
  const causas = useQuery({ queryKey: ['causas-publicas'], queryFn: getCausasPublicas });
  const totales = useTotales(CLAVE, getNovedadesGestion, ESTADOS);
  const total = totales.PUBLICADA + totales.OCULTA;

  const aplicar = (nuevos) => {
    setFiltros(nuevos);
    setPagina(1);
  };
  const lista = (label, campo, todos, opciones) => ({
    label,
    value: filtros[campo],
    onChange: (valor) => aplicar({ ...filtros, [campo]: valor }),
    options: [{ value: '', label: todos }, ...opciones],
  });
  const alternar = (n) =>
    ejecutar(() => actualizarNovedad(n.novedadId, { publicada: !n.publicada }), {
      exito: n.publicada
        ? ['Novedad oculta', 'Ya no se ve en la web.']
        : ['Novedad publicada', 'Ya se ve en la web.'],
    });

  async function eliminar() {
    const listo = await ejecutar(() => eliminarNovedad(aEliminar.novedadId), {
      exito: ['Novedad eliminada'],
    });
    if (!listo) return;
    setAEliminar(null);
    if (data.items.length === 1 && pagina > 1) setPagina(pagina - 1);
  }

  return (
    <>
      <PanelHero
        icon={Newspaper}
        sobre="Campañas"
        title="Novedades y"
        resalte="evidencias"
        subtitle={
          esAdmin ? 'Cuenta en la web qué se logró con cada causa.' : 'Cuenta en la web qué se logró con tus rifas.'
        }
        actions={
          <Button variant="amber" onClick={() => setEditando({})}>
            <Plus /> Nueva novedad
          </Button>
        }
      />
      <PanelKpiGrid
        items={[
          {
            label: 'Novedades',
            value: total,
            icon: Newspaper,
            trendText: esAdmin ? 'De todos los autores' : 'Escritas por ti',
          },
          {
            label: 'Publicadas',
            value: totales.PUBLICADA,
            parte: total ? totales.PUBLICADA / total : 0,
            icon: Eye,
            trendText: 'Se ven en la web',
          },
          { label: 'Ocultas', value: totales.OCULTA, icon: EyeOff, trendText: 'Solo en el panel' },
          {
            label: 'Entregas',
            value: entregas.data?.pagination.total ?? 0,
            icon: HandCoins,
            trendText: 'Con ayuda entregada',
          },
        ]}
      />
      <PanelFilterBar
        hasActiveFilters={Object.values(filtros).some(Boolean)}
        onResetFilters={() => aplicar(INICIAL)}
        selects={[
          lista('Tipo', 'tipo', 'Todos', TIPOS_NOVEDAD.map(({ id, texto }) => ({ value: id, label: texto }))),
          lista('Causa', 'causa', 'Todas', (causas.data?.items ?? []).map((c) => ({ value: c.causaId, label: c.nombre }))),
          lista('Estado', 'estado', 'Todas', [
            { value: 'PUBLICADA', label: 'Publicadas' },
            { value: 'OCULTA', label: 'Ocultas' },
          ]),
        ]}
      />
      {isError ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <DataTable
          title="Listado de novedades"
          subtitle="De la más reciente a la más antigua"
          icon={Newspaper}
          columns={columnasNovedades({
            esAdmin,
            ocupado,
            onAlternar: alternar,
            onVer: (n) => navigate(`/novedades?ver=${n.novedadId}`),
            onEditar: (n) => setEditando({ id: n.novedadId }),
            onEliminar: setAEliminar,
          })}
          data={data?.items}
          loading={isPending}
          rowKey="novedadId"
          page={pagina}
          totalPages={data?.pagination.totalPages}
          total={data?.pagination.total}
          pageSize={POR_PAGINA}
          onPageChange={setPagina}
          itemLabel="novedades"
          emptyTitle="No hay novedades"
          emptyDescription="Publica la primera o prueba con otros filtros."
        />
      )}

      {editando && <EditorNovedad id={editando.id} onClose={() => setEditando(null)} />}
      <ConfirmModal
        open={Boolean(aEliminar)}
        onClose={() => setAEliminar(null)}
        onConfirm={eliminar}
        loading={ocupado}
        title="Eliminar novedad"
        message={`Se eliminará «${aEliminar?.titulo}» con su foto. No se puede deshacer; si solo quieres retirarla de la web, ocúltala.`}
        confirmText="Eliminar novedad"
      />
    </>
  );
}
