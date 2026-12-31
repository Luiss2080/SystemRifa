import { ExternalLink, FolderKanban, Gift, Pencil, PiggyBank, Store, Target } from 'lucide-react';
import { temaCausa } from '../../datos/causas.js';
import { fotoCausa } from '../../datos/fotos.js';
import { formatearBs, parteDe } from '../../utils/format.js';
import { Datos } from '../panel/Datos.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';

/** Ventana «Ver» de una causa, con su avance y los accesos a la web. */
export function FichaCausa({ causa, onClose, onEditar }) {
  const { causaId, nombre, descripcion, meta, recaudado, rifasCount, solicitudesCount } = causa;
  const { id, icono, texto } = temaCausa(causa);
  const avance = Math.round(parteDe(recaudado, meta) * 100);

  return (
    <Modal
      open
      onClose={onClose}
      icon={icono}
      badge={texto}
      title={nombre}
      tone="verde"
      datos={[
        [Target, 'Meta', Number(meta) > 0 ? formatearBs(meta) : 'Sin meta'],
        [PiggyBank, 'Recaudado', formatearBs(recaudado)],
      ]}
      footer={
        <>
          <Button variant="secondary" onClick={onEditar}>
            <Pencil /> Editar
          </Button>
          {rifasCount > 0 && (
            <Button variant="secondary" to={`/explorar?causaId=${causaId}`}>
              <Store /> Sus rifas
            </Button>
          )}
          <Button to={`/causas/${causaId}`}>
            <ExternalLink /> Ver en la web
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <img src={fotoCausa(id)} alt="" className="aspect-[16/6] w-full rounded-2xl object-cover" />
        <p className="text-sm leading-relaxed whitespace-pre-line text-tinta/85">
          {descripcion || 'Esta causa todavía no tiene descripción.'}
        </p>
        {Number(meta) > 0 && (
          <div className="rounded-2xl bg-nube p-3.5">
            <p className="mb-2 flex justify-between text-xs font-bold">
              <span>Avance hacia la meta</span>
              <span>{avance} %</span>
            </p>
            <span className="block h-2.5 overflow-hidden rounded-full bg-tinta/10">
              <span className="block h-full rounded-full bg-verde" style={{ width: `${Math.min(100, avance)}%` }} />
            </span>
          </div>
        )}
        <Datos
          datos={[
            [Gift, 'Rifas', rifasCount],
            [FolderKanban, 'Solicitudes', solicitudesCount ?? 0],
          ]}
        />
      </div>
    </Modal>
  );
}
