import { useState } from 'react';
import { AtSign, Lock, Mail, Phone, ShieldCheck, UserPlus, UserRound } from 'lucide-react';
import { registroRequest } from '../../features/auth/authApi.js';
import { Button } from '../ui/Button.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { useAccion } from '../../hooks/useAccion.js';

const CAMPOS = [
  { name: 'nombres', label: 'Nombres', icon: UserRound, required: true, minLength: 2, maxLength: 80 },
  { name: 'apellidos', label: 'Apellidos', icon: UserRound, required: true, minLength: 2, maxLength: 80 },
  { name: 'alias', label: 'Alias', icon: AtSign, required: true, minLength: 3, maxLength: 40, helperText: 'Es lo único que se ve en público.' },
  { name: 'telefono', label: 'Teléfono', icon: Phone, type: 'tel', minLength: 6, maxLength: 20, helperText: 'Opcional.' },
  { name: 'email', label: 'Correo electrónico', icon: Mail, type: 'email', required: true, maxLength: 120 },
  { name: 'password', label: 'Contraseña inicial', icon: Lock, type: 'password', required: true, minLength: 8, autoComplete: 'new-password', helperText: 'Ocho caracteres o más, con letras y números.' },
];

/** Registro de una cuenta. Se crea con el rol de participante. */
export function UsuarioNuevoModal({ onClose }) {
  const [form, setForm] = useState(Object.fromEntries(CAMPOS.map(({ name }) => [name, ''])));
  const [ocupado, ejecutar] = useAccion([['admin-usuarios']]);

  function cambiar({ target: { name, value } }) {
    setForm((f) => ({
      ...f,
      [name]: name === 'alias' ? value.toLowerCase().replace(/\s+/g, '') : value,
    }));
  }

  async function crear(e) {
    e.preventDefault();
    const { password, telefono, ...datos } = form;
    const listo = await ejecutar(() =>
        registroRequest({
          ...Object.fromEntries(Object.entries(datos).map(([k, v]) => [k, v.trim()])),
          telefono: telefono.trim() || undefined,
          password,
        }), { exito: ['Cuenta creada', `@${form.alias} ya puede ingresar.`] });
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={UserPlus}
      badge="Usuarios"
      title="Nueva cuenta"
      description="Después puedes darle otros roles."
      maxWidth="max-w-3xl"
      datos={[
        [UserRound, 'Persona', `${form.nombres} ${form.apellidos}`.trim() || 'Sin nombre todavía'],
        [AtSign, 'Se verá como', form.alias ? `@${form.alias}` : 'Escribe el alias'],
        [ShieldCheck, 'Rol inicial', 'Participante'],
      ]}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-usuario" size="sm" loading={ocupado}>
            Crear cuenta
          </Button>
        </>
      }
    >
      <form id="form-usuario" onSubmit={crear} className="grid gap-3.5 sm:grid-cols-2">
        {CAMPOS.map((campo) => (
          <Input
            key={campo.name}
            {...campo}
            id={`usuario-${campo.name}`}
            value={form[campo.name]}
            onChange={cambiar}
          />
        ))}
      </form>
    </Modal>
  );
}
