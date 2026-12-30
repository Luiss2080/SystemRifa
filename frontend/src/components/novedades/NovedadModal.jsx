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
        <div className={`grid gap-5 md:grid-cols-2 ${acento}`}>
          <FotoNovedad novedad={novedad} className="min-h-64 rounded-2xl md:min-h-80" />
          <div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold text-tinta/70 [&_svg]:size-3.5 [&>li]:flex [&>li]:items-center [&>li]:gap-1.5">
              <li>
                <CalendarDays aria-hidden="true" /> {formatearFechaCorta(novedad.creadoEn)}
              </li>
              <li>
                <UserRound aria-hidden="true" /> {novedad.publicadoPor}
              </li>
              {novedad.causa && (
                <li>
                  <HeartHandshake aria-hidden="true" /> {novedad.causa.nombre}
                </li>
              )}
            </ul>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-tinta/85">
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
