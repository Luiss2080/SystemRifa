import { useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  HeartHandshake,
  MessageCircleHeart,
  Send,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { TarjetaMensaje } from '../../components/comunidad/TarjetaMensaje.jsx';
import {
  PanelFilterBar,
  PanelHero,
  PanelKpiGrid,
  RowActionButton,
  RowActions,
} from '../../components/panel/PanelKit.jsx';
import { Badge, textoEstado } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { DataTable } from '../../components/ui/DataTable.jsx';
import { ErrorState } from '../../components/ui/Feedback.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { getApoyosAdmin, moderarApoyo } from '../../features/comunidad/comunidadApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { useListado, useTotales } from '../../hooks/useListado.js';
import { formatearFecha, parteDe } from '../../utils/format.js';
import { Identidad } from '../../components/ui/Identidad.jsx';

const CLAVE = 'admin-apoyos';
const ESTADOS = [
  { value: '', label: 'Todos' },
  { value: 'PENDIENTE', label: 'Por revisar' },
  { value: 'PUBLICADO', label: 'Publicados' },
  { value: 'OCULTO', label: 'Ocultos' },
];
const CODIGOS = ESTADOS.slice(1).map(({ value }) => value);
const ORDENES = [
  { value: 'recientes', label: 'Más recientes' },
  { value: 'antiguos', label: 'Más antiguos', comparar: (a, b) => a.mensajeId - b.mensajeId },
  {
    value: 'causa',
    label: 'Por causa',
    comparar: (a, b) => a.causa.nombre.localeCompare(b.causa.nombre, 'es'),
  },
];
const EXITOS = {
  PUBLICADO: ['Mensaje publicado', 'Ya se ve en el muro de la causa.'],
  OCULTO: ['Mensaje oculto', 'Dejó de verse en la web.'],
};
const campos = (m) => [m.texto, m.alias, m.causa.nombre];

export function AdminApoyosPage() {
  const [leido, setLeido] = useState(null);
  const { consulta, filas, total, filtros, paginacion, exportar } = useListado({
    clave: CLAVE,
    consultar: getApoyosAdmin,
    campos,
    estados: ESTADOS,
    ordenes: ORDENES,
  });
  const totales = useTotales(CLAVE, getApoyosAdmin, CODIGOS);
  const { PENDIENTE, PUBLICADO, OCULTO } = totales;
  const [ocupado, ejecutar] = useAccion([[CLAVE], ['contador', 'apoyos'], ['apoyos'], ['mis-apoyos']]);
  const todos = PENDIENTE + PUBLICADO + OCULTO;

  async function moderar(mensaje, estado) {
    const hecho = await ejecutar(() => moderarApoyo(mensaje.mensajeId, estado), {
      exito: EXITOS[estado],
      error: 'No se pudo cambiar el mensaje',
    });
    if (hecho) setLeido(null);
  }

  const columnas = [
    {
      key: 'texto',
      label: 'Mensaje',
      icon: MessageCircleHeart,
      csv: (m) => m.texto,
      render: (m) => (
        <p className="mx-auto line-clamp-2 max-w-sm min-w-52 font-semibold break-words">«{m.texto}»</p>
      ),
    },
    {
      key: 'alias',
      label: 'Alias',
      ancha: true,
      icon: User,
      csv: (m) => `@${m.alias}`,
      render: (m) => <Identidad persona={m.alias} titulo={`@${m.alias}`} ancho="sm" />,
    },
    { key: 'causa', label: 'Causa', icon: HeartHandshake, csv: (m) => m.causa.nombre, render: (m) => m.causa.nombre },
    {
      key: 'fecha',
      label: 'Enviado',
      icon: CalendarDays,
      csv: (m) => formatearFecha(m.creadoEn),
      render: (m) => (
        <span className="text-xs whitespace-nowrap text-tinta/75">{formatearFecha(m.creadoEn)}</span>
      ),
    },
    {
      key: 'estado',
      label: 'Estado',
      icon: CheckCircle2,
      csv: (m) => textoEstado(m.estado),
      render: (m) => <Badge estado={m.estado} />,
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: SlidersHorizontal,
      render: (m) => (
        <RowActions>
          <RowActionButton icon={Eye} title="Leer completo" tone="view" onClick={() => setLeido(m)} />
          <RowActionButton
            icon={Send}
            title="Publicar"
            tone="primary"
            disabled={ocupado || m.estado === 'PUBLICADO'}
            onClick={() => moderar(m, 'PUBLICADO')}
          />
          <RowActionButton
            icon={EyeOff}
            title="Ocultar"
            tone="danger"
            disabled={ocupado || m.estado === 'OCULTO'}
            onClick={() => moderar(m, 'OCULTO')}
          />
        </RowActions>
      ),
    },
  ];

  return (
    <>
      <PanelHero
        icon={MessageCircleHeart}
        title="Mensajes de"
        resalte="apoyo"
        subtitle="Lee lo que la comunidad escribe a cada causa y decide qué se publica en su muro."
      />
      <PanelKpiGrid
        items={[
          { label: 'Por revisar', value: PENDIENTE, icon: Clock, accent: 'ambar', trendText: PENDIENTE ? 'Esperan tu respuesta' : 'Todo al día', texto: 'Parte de lo recibido', parte: parteDe(PENDIENTE, todos) },
          { label: 'Publicados', value: PUBLICADO, icon: Eye, accent: 'verde', trendText: 'Se ven en la web', texto: 'En el muro de su causa', parte: parteDe(PUBLICADO, todos) },
          { label: 'Ocultos', value: OCULTO, icon: EyeOff, accent: 'rosa', trendText: 'Nadie los ve', texto: 'Se pueden publicar otra vez', parte: parteDe(OCULTO, todos) },
          { label: 'Recibidos', value: todos, icon: MessageCircleHeart, accent: 'petroleo', trendText: `Revisados: ${PUBLICADO + OCULTO}`, texto: 'Ya tienen decisión', parte: parteDe(PUBLICADO + OCULTO, todos) },
        ]}
      />
      <PanelFilterBar
        {...filtros}
        conteos={totales}
        csv={exportar('mensajes-de-apoyo', columnas)}
        searchPlaceholder="Buscar por texto, alias o causa"
      />
      {consulta.isError ? (
        <ErrorState onRetry={consulta.refetch} />
      ) : (
        <DataTable
          title="Mensajes recibidos"
          subtitle="En público solo aparece el alias"
          icon={MessageCircleHeart}
          columns={columnas}
          data={filas}
          loading={consulta.isPending}
          rowKey="mensajeId"
          itemLabel={total === 1 ? 'mensaje' : 'mensajes'}
          emptyTitle="No hay mensajes con estos filtros"
          emptyDescription="Cambia el estado o quita la búsqueda."
          {...paginacion}
        />
      )}
      <Modal
        open={Boolean(leido)}
        onClose={() => setLeido(null)}
        icon={MessageCircleHeart}
        tone="amber"
        badge="Así se verá en el muro"
        title={leido?.causa.nombre}
        maxWidth="max-w-lg"
        footer={
          <>
            {leido?.estado !== 'OCULTO' && (
              <Button variant="danger" size="sm" disabled={ocupado} onClick={() => moderar(leido, 'OCULTO')}>
                <EyeOff /> Ocultar
              </Button>
            )}
            {leido?.estado !== 'PUBLICADO' && (
              <Button size="sm" disabled={ocupado} onClick={() => moderar(leido, 'PUBLICADO')}>
                <Send /> Publicar
              </Button>
            )}
          </>
        }
      >
        {leido && (
          <div className="space-y-3 px-1 py-2">
            <TarjetaMensaje mensaje={leido} turno={leido.mensajeId} />
            <p className="flex items-center justify-center gap-2 text-xs text-tinta/70">
              <Badge estado={leido.estado} /> {formatearFecha(leido.creadoEn)}
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
