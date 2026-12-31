import { useQuery } from '@tanstack/react-query';
import { CalendarDays, Gift, HandCoins, HeartHandshake, UserRound } from 'lucide-react';
import { tipoNovedad } from '../../datos/novedades.js';
import { getNovedad } from '../../features/novedades/novedadesApi.js';
import { formatearBs, formatearFechaCorta } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { ErrorState } from '../ui/Feedback.jsx';
import { Modal } from '../ui/Modal.jsx';
import { CardGridSkeleton } from '../ui/Skeleton.jsx';
import { FotoNovedad } from './FotoNovedad.jsx';

const TONOS = { AVANCE: 'verde', ENTREGA: 'amber', AGRADECIMIENTO: 'emerald', ANUNCIO: 'verde' };

/** Publicación completa, con su foto, lo gastado y el camino a su causa o rifa. */
export function NovedadModal({ id, onClose }) {
  const { data, isError, refetch } = useQuery({
    queryKey: ['novedades', 'detalle', id],
    queryFn: () => getNovedad(id),
  });
  const novedad = data?.novedad;
  const { texto, icono, acento } = tipoNovedad(novedad?.tipo);

  return (
    <Modal
      open
      onClose={onClose}
      icon={icono}
      tone={TONOS[novedad?.tipo]}
      datos={
        novedad
          ? [
              [CalendarDays, 'Publicada', formatearFechaCorta(novedad.creadoEn)],
              [UserRound, 'Publica', novedad.publicadoPor],
              ...(novedad.causa ? [[HeartHandshake, 'Causa', novedad.causa.nombre]] : []),
              ...(novedad.rifa ? [[Gift, 'Rifa', novedad.rifa.nombre]] : []),
            ]
          : []
      }
      badge={novedad ? texto : 'Novedad'}
      title={novedad?.titulo ?? (isError ? 'No disponible' : 'Cargando…')}
      footer={
        (novedad?.rifa || novedad?.causa) && (
          <>
            {novedad.rifa && (
              <Button size="sm" variant="secondary" to={`/rifas/${novedad.rifa.rifaId}`}>
                <Gift /> Ver la rifa
              </Button>
            )}
            {novedad.causa && (
              <Button size="sm" to={`/causas/${novedad.causa.causaId}`}>
                <HeartHandshake /> Conocer la causa
              </Button>
            )}
          </>
        )
      }
    >
      {isError && <ErrorState onRetry={refetch} />}
      {!novedad && !isError && <CardGridSkeleton count={1} className="" />}
      {novedad && (
        <div className={`space-y-4 ${acento}`}>
          <FotoNovedad novedad={novedad} className="aspect-[16/8] rounded-2xl" />
          <div>
            <p className="text-sm leading-relaxed whitespace-pre-line text-tinta/85">
              {novedad.contenido}
            </p>
            {novedad.montoUsado && (
              <p className="mt-4 flex items-center gap-3 rounded-2xl bg-(--acento) p-3.5 text-(--sobre-acento)">
                <HandCoins className="size-7 shrink-0" aria-hidden="true" />
                <span>
                  <span className="block text-xs">Monto usado, según quien publica</span>
                  <strong className="font-titulo text-xl font-extrabold">
                    {formatearBs(novedad.montoUsado)}
                  </strong>
                </span>
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
