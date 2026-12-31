import { useState } from 'react';
import { Banknote, Gift, Pencil, Plus, Ticket, Trash2 } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { desactivarPremioApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearBs } from '../../utils/format.js';
import { PanelCard, RowActionButton } from '../panel/PanelKit.jsx';
import { Button } from '../ui/Button.jsx';
import { ConfirmModal } from '../ui/Modal.jsx';
import { clavesRifa } from './claves.js';
import { PremioModal } from './PremioModal.jsx';

/** Premios de una rifa abierta, con alta, edición y retiro. */
export function PremiosRifa({ rifa, puedeEditar }) {
  const [ventana, setVentana] = useState({});
  const [ocupado, ejecutar] = useAccion(clavesRifa(rifa.rifaId));
  const premios = rifa.premios ?? [];
  const cerrar = () => setVentana({});

  async function retirar() {
    const listo = await ejecutar(() => desactivarPremioApi(ventana.premio.premioId), {
      exito: ['Premio retirado', 'Ya no aparece en la rifa.'],
      error: 'No se pudo retirar el premio',
    });
    if (listo) cerrar();
  }

  const agregar = puedeEditar && (
    <Button size="sm" onClick={() => setVentana({ tipo: 'formulario' })}>
      <Plus /> Agregar premio
    </Button>
  );

  return (
    <PanelCard
      icon={Gift}
      title="Premios"
      subtitle={premios.length ? 'En el orden del sorteo' : 'Sin premios la rifa no se publica'}
      accent="ambar"
      actions={premios.length > 0 && agregar}
    >
      {premios.length === 0 ? (
        <div className="m-auto flex flex-col items-center gap-3 py-6 text-center">
          <span className="flex size-14 animate-flotar items-center justify-center rounded-2xl bg-(--acento) text-(--sobre-acento)">
            <Gift className="size-7" aria-hidden="true" />
          </span>
          <p className="max-w-xs text-sm text-tinta/75">
            Carga al menos un premio para que la gente pueda elegir números.
          </p>
          {agregar}
        </div>
      ) : (
        <ol className="escalonado max-h-96 flex-1 space-y-2 overflow-y-auto">
          {premios.map((premio, i) => {
            const Dibujo = dibujoPremio(premio.nombre);
            return (
              <li
                key={premio.premioId}
                className="flex items-center gap-3 rounded-2xl bg-(--acento)/12 p-2.5"
              >
                <span className="relative flex size-12 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
                  <Dibujo className="size-7" strokeWidth={1.6} aria-hidden="true" />
                  <span className="absolute -top-1 -left-1 flex size-5 items-center justify-center rounded-full bg-(--acento) text-[11px] font-extrabold">
                    {i + 1}
                  </span>
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-tight font-extrabold">{premio.nombre}</p>
                  <p className="line-clamp-1 text-xs max-sm:line-clamp-3 text-tinta/70">
                    {[premio.valor && formatearBs(premio.valor), premio.descripcion]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                {puedeEditar && (
                  <div className="flex gap-1.5">
                    <RowActionButton
                      icon={Pencil}
                      title={`Editar ${premio.nombre}`}
                      tone="edit"
                      onClick={() => setVentana({ tipo: 'formulario', premio })}
                    />
                    <RowActionButton
                      icon={Trash2}
                      title={`Retirar ${premio.nombre}`}
                      tone="danger"
                      onClick={() => setVentana({ tipo: 'retirar', premio })}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      {ventana.tipo === 'formulario' && (
        <PremioModal rifaId={rifa.rifaId} premio={ventana.premio} onClose={cerrar} />
      )}
      <ConfirmModal
        open={ventana.tipo === 'retirar'}
        onClose={cerrar}
        onConfirm={retirar}
        loading={ocupado}
        title="¿Retirar este premio?"
        message={
          <>
            <strong>{ventana.premio?.nombre}</strong> dejará de verse en la rifa y no entrará al
            sorteo.
          </>
        }
        confirmText="Retirar premio"
        datos={[
          [Gift, 'Premio', ventana.premio?.nombre],
          [Banknote, 'Valor', ventana.premio?.valor ? formatearBs(ventana.premio.valor) : 'Sin valor declarado'],
          [Ticket, 'Rifa', rifa.nombre],
        ]}
      />
    </PanelCard>
  );
}
