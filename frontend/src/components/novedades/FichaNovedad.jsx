import { CalendarDays, ExternalLink, Gift, HandCoins, HeartHandshake, Pencil, UserRound } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { tipoNovedad } from '../../datos/novedades.js';
import { getNovedadGestion } from '../../features/novedades/novedadesApi.js';
import { formatearBs, formatearFechaCorta } from '../../utils/format.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { ErrorState } from '../ui/Feedback.jsx';
import { Modal } from '../ui/Modal.jsx';
import { TableSkeleton } from '../ui/Skeleton.jsx';
import { FotoNovedad } from './FotoNovedad.jsx';

/** Ventana «Ver» del panel. También abre las ocultas, que no se ven en la web. */
export function FichaNovedad({ novedad: n, onClose, onEditar }) {
  const { texto, icono, acento } = tipoNovedad(n.tipo);
  const { data, isError, refetch } = useQuery({
    queryKey: ['novedades-gestion', 'ficha', n.novedadId],
    queryFn: () => getNovedadGestion(n.novedadId),
  });
  const completa = data?.novedad;

  return (
    <Modal
      open
      onClose={onClose}
      icon={icono}
      badge={texto}
      title={n.titulo}
      datos={[
        [HeartHandshake, 'Causa', n.causa?.nombre ?? 'General'],
        ...(n.rifa ? [[Gift, 'Rifa', n.rifa.nombre]] : []),
        [CalendarDays, 'Escrita', formatearFechaCorta(n.creadoEn)],
        [UserRound, 'Autor', `@${n.autor}`],
        ...(n.montoUsado ? [[HandCoins, 'Monto usado', formatearBs(n.montoUsado)]] : []),
      ]}
      lado={
        <span className="rounded-full bg-white">
          <Badge color={n.publicada ? 'emerald' : 'slate'}>{n.publicada ? 'En la web' : 'Oculta'}</Badge>
        </span>
      }
      footer={
        <>
          <Button variant="secondary" onClick={onEditar}>
            <Pencil /> Editar
          </Button>
          {n.publicada ? (
            <Button to={`/novedades?ver=${n.novedadId}`}>
              <ExternalLink /> Ver en la web
            </Button>
          ) : (
            <Button onClick={onClose}>Cerrar</Button>
          )}
        </>
      }
    >
      {isError && <ErrorState onRetry={refetch} />}
      {!completa && !isError && <TableSkeleton rows={4} />}
      {completa && (
        <div className={`space-y-4 ${acento}`}>
          <FotoNovedad novedad={completa} src={completa.imagen} className="aspect-[16/8] rounded-2xl" />
          <p className="text-sm leading-relaxed whitespace-pre-line text-tinta/85">{completa.contenido}</p>
        </div>
      )}
    </Modal>
  );
}
