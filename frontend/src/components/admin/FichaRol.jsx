import { Grid3x3, KeyRound, Layers, ShieldCheck, Users } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { agruparPorRecurso, nombrePermiso, nombreRecurso, nombreRol } from './etiquetas.js';

/** Ventana «Ver» de un rol: qué puede hacer, agrupado por módulo. */
export function FichaRol({ rol, delSistema, onClose, onMatriz }) {
  const grupos = agruparPorRecurso(rol.permisos);
  return (
    <Modal
      open
      onClose={onClose}
      icon={ShieldCheck}
      badge={delSistema ? 'Rol del sistema' : 'Rol propio'}
      title={nombreRol(rol.nombre)}
      description={rol.descripcion}
      datos={[
        [Users, 'Cuentas', rol.usuariosCount],
        [KeyRound, 'Permisos', rol.permisos.length],
        [Layers, 'Módulos', grupos.length],
      ]}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button onClick={onMatriz}>
            <Grid3x3 /> Ver en la matriz
          </Button>
        </>
      }
    >
      {grupos.length === 0 && (
        <p className="rounded-2xl bg-ambar/15 p-4 text-center text-sm">
          Este rol todavía no tiene permisos. Márcalos en la matriz.
        </p>
      )}
      <dl className="grid gap-2.5 sm:grid-cols-2">
        {grupos.map(([recurso, permisos]) => (
          <div key={recurso} className="rounded-2xl bg-(--acento)/10 p-3">
            <dt className="text-xs font-extrabold text-(--acento-texto)">{nombreRecurso(recurso)}</dt>
            {permisos.map((permiso) => (
              <dd key={permiso.permisoId} className="mt-0.5 text-sm">
                {nombrePermiso(permiso)}
              </dd>
            ))}
          </div>
        ))}
      </dl>
    </Modal>
  );
}
