import { useState } from 'react';
import { AtSign, LockKeyhole, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { restablecerPasswordUsuarioApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { Button } from '../ui/Button.jsx';
import { Copiar } from '../ui/Copiar.jsx';
import { Modal } from '../ui/Modal.jsx';

const PASOS = [
  { icono: UserRound, texto: 'Confirma antes que la cuenta es de quien te escribe.' },
  { icono: LogOut, texto: 'Su contraseña actual deja de servir y se cierran sus sesiones.' },
  { icono: ShieldCheck, texto: 'Pídele que la cambie en «Mi perfil» al ingresar.' },
];

/** Crea una contraseña temporal para otra cuenta y la muestra una sola vez. */
export function RestablecerPasswordModal({ usuario, onClose }) {
  const [temporal, setTemporal] = useState('');
  const [ocupado, ejecutar] = useAccion([['admin-auditoria']]);

  async function restablecer() {
    const respuesta = await ejecutar(() => restablecerPasswordUsuarioApi(usuario.usuarioId), {
      exito: ['Contraseña restablecida', `@${usuario.alias}`],
      error: 'No se pudo restablecer',
    });
    if (respuesta) setTemporal(respuesta.passwordTemporal);
  }

  return (
    <Modal
      open
      onClose={onClose}
      closeOnBackdrop={!temporal}
      icon={LockKeyhole}
      badge="Acceso de la cuenta"
      title="Restablecer contraseña"
      datos={[
        [UserRound, 'Persona', `${usuario.nombres} ${usuario.apellidos}`],
        [AtSign, 'Alias', usuario.alias],
        [Mail, 'Correo', usuario.email],
      ]}
      maxWidth="max-w-lg"
      footer={
        temporal ? (
          <Button size="sm" onClick={onClose}>
            Ya la entregué
          </Button>
        ) : (
          <>
            <Button variant="secondary" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button size="sm" loading={ocupado} onClick={restablecer}>
              Crear contraseña temporal
            </Button>
          </>
        )
      }
    >
      {temporal ? (
        <div role="status" className="space-y-3 text-center">
          <p className="text-sm text-tinta/75">Contraseña temporal</p>
          <p className="rounded-2xl bg-nube px-4 py-5 font-mono text-2xl font-bold tracking-wide text-tinta select-all">
            {temporal}
          </p>
          <Copiar valor={temporal} texto="Copiar contraseña" className="mx-auto" />
          <p className="text-sm text-balance text-tinta/75">
            Cópiala ahora: al cerrar esta ventana no se puede volver a ver.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {PASOS.map(({ icono: Icono, texto }) => (
            <li key={texto} className="flex items-center gap-3 rounded-2xl bg-nube p-3 text-sm">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-petroleo shadow-sm">
                <Icono className="size-4.5" aria-hidden="true" />
              </span>
              {texto}
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
