import { CalendarDays, Eye, HandCoins, HeartHandshake, Newspaper, Pencil, Settings2, Trash2, UserRound } from 'lucide-react';
import { tipoNovedad } from '../../datos/novedades.js';
import { formatearBs, formatearFechaCorta, formatearMonto } from '../../utils/format.js';
import { Interruptor } from '../admin/Interruptor.jsx';
import { RowActionButton, RowActions } from '../panel/PanelKit.jsx';
import { FotoNovedad } from './FotoNovedad.jsx';

/** Columnas de la tabla del panel. El autor solo le interesa a administración. */
export function columnasNovedades({ esAdmin, ocupado, onAlternar, onVer, onEditar, onEliminar }) {
  return [
    {
      key: 'titulo',
      label: 'Novedad',
      icon: Newspaper,
      csv: (n) => n.titulo,
      render: (n) => {
        const { texto, acento } = tipoNovedad(n.tipo);
        // La foto de una novedad oculta no es pública: en su lugar va el icono.
        const visible = { ...n, tieneImagen: n.tieneImagen && n.publicada };
        return (
          <div className={`mx-auto flex w-68 items-center gap-3 text-left ${acento}`}>
            <FotoNovedad novedad={visible} className="size-14 shrink-0 rounded-xl [&_svg]:size-6" />
            <span className="min-w-0">
              <strong className="line-clamp-2 leading-snug">{n.titulo}</strong>
              <span className="text-xs font-bold text-(--acento-texto)">{texto}</span>
              {!n.tieneImagen && <span className="text-xs text-tinta/65"> · Sin foto</span>}
            </span>
          </div>
        );
      },
    },
    {
      key: 'destino',
      label: 'Causa o rifa',
      icon: HeartHandshake,
      csv: (n) => [n.causa?.nombre ?? 'General', n.rifa?.nombre].filter(Boolean).join(' / '),
      render: (n) => (
        <span className="mx-auto block w-40">
          <strong className="block">{n.causa?.nombre ?? 'General'}</strong>
          {n.rifa && <span className="block text-xs text-tinta/65">{n.rifa.nombre}</span>}
        </span>
      ),
    },
    {
      key: 'monto',
      label: 'Monto usado',
      icon: HandCoins,
      csv: (n) => (n.montoUsado ? formatearMonto(n.montoUsado) : ''),
      cellClassName: 'whitespace-nowrap tabular-nums',
      render: (n) => (n.montoUsado ? <strong>{formatearBs(n.montoUsado)}</strong> : <span className="text-tinta/60">Sin gasto</span>),
    },
    {
      key: 'fecha',
      label: 'Fecha',
      icon: CalendarDays,
      csv: (n) => formatearFechaCorta(n.creadoEn),
      cellClassName: 'whitespace-nowrap',
      render: (n) => formatearFechaCorta(n.creadoEn),
    },
    ...(esAdmin
      ? [{ key: 'autor', label: 'Autor', icon: UserRound, csv: (n) => n.autor, render: (n) => `@${n.autor}` }]
      : []),
    {
      key: 'publicada',
      label: 'En la web',
      icon: Eye,
      csv: (n) => (n.publicada ? 'Publicada' : 'Oculta'),
      render: (n) => (
        <Interruptor
          activo={n.publicada}
          disabled={ocupado}
          onChange={() => onAlternar(n)}
          etiqueta={`${n.publicada ? 'Ocultar' : 'Publicar'} «${n.titulo}»`}
        />
      ),
    },
    {
      key: 'acciones',
      label: 'Acciones',
      icon: Settings2,
      render: (n) => (
        <RowActions>
          <RowActionButton
            icon={Eye}
            title="Ver novedad"
            tone="view"
            onClick={() => onVer(n)}
          />
          <RowActionButton icon={Pencil} title="Editar novedad" tone="edit" onClick={() => onEditar(n)} />
          <RowActionButton icon={Trash2} title="Eliminar novedad" tone="danger" onClick={() => onEliminar(n)} />
        </RowActions>
      ),
    },
  ];
}
