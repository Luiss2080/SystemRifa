import { useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Inbox, PenLine } from 'lucide-react';
import { motivoPorId } from '../../datos/consultas.js';
import { getMisConsultasApi } from '../../features/atencion/atencionApi.js';
import { formatearFecha } from '../../utils/format.js';
import { PanelCard } from '../panel/Hero.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { ErrorState, Spinner } from '../ui/Feedback.jsx';
import { PaginationCard } from '../ui/Paginacion.jsx';

const POR_PAGINA = 5;

/** Consultas que envió la persona con su sesión, con el estado de cada una. */
export function MisConsultas({ onEscribir }) {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['mis-consultas', page],
    queryFn: () => getMisConsultasApi({ page, limit: POR_PAGINA }),
    placeholderData: keepPreviousData,
  });
  const items = data?.items ?? [];
  const { total = 0, totalPages = 1 } = data?.pagination ?? {};
  const desde = (page - 1) * POR_PAGINA;

  return (
    <PanelCard
      icon={Inbox}
      title="Mis consultas"
      subtitle="Las que enviaste con tu cuenta"
      accent="verde"
      actions={
        <Button size="sm" onClick={onEscribir}>
          <PenLine /> Escribir
        </Button>
      }
    >
      {isPending && <Spinner className="m-auto" />}
      {isError && <ErrorState onRetry={refetch} />}
      {data && total === 0 && (
        <p className="m-auto py-6 text-center text-sm text-tinta/70">
          Todavía no enviaste consultas. Si algo no queda claro, escríbenos.
        </p>
      )}
      {items.length > 0 && (
        <ul key={page} className="escalonado flex-1 space-y-2">
          {items.map(({ consultaId, motivo, mensaje, estado, creadoEn }) => {
            const { icono: Icono, texto } = motivoPorId(motivo);
            return (
              <li key={consultaId} className="flex gap-3 rounded-xl bg-(--acento)/8 p-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--acento) text-(--sobre-acento)">
                  <Icono className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm">{texto}</strong>
                    <Badge estado={estado} />
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm wrap-anywhere text-tinta/80">{mensaje}</p>
                  <p className="mt-1 text-xs text-tinta/65">
                    N.º {consultaId}, {formatearFecha(creadoEn)}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {totalPages > 1 && (
        <PaginationCard
          page={page}
          totalPages={totalPages}
          total={total}
          showingFrom={desde + 1}
          showingTo={desde + items.length}
          onPageChange={setPage}
          itemLabel="consultas"
          className="mt-3 rounded-xl"
        />
      )}
    </PanelCard>
  );
}
