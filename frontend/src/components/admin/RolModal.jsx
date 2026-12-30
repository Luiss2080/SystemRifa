import { useState } from 'react';
import { ShieldPlus } from 'lucide-react';
import { crearRolApi } from '../../features/panel/panelApi.js';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { useAccion } from '../../hooks/useAccion.js';

export function RolModal({ onClose }) {
  const [form, setForm] = useState({ nombre: '', descripcion: '' });
  const [ocupado, ejecutar] = useAccion([['admin-roles']]);
  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function crear(e) {
    e.preventDefault();
    const listo = await ejecutar(() =>
        crearRolApi({
          nombre: form.nombre.trim().toUpperCase(),
          descripcion: form.descripcion.trim() || null,
        }), { exito: ['Rol creado', 'Ahora asígnale permisos en la matriz.'] });
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={ShieldPlus}
      badge="Roles"
      title="Nuevo rol"
      description="Empieza sin permisos. Se los das después en la matriz."
      maxWidth="max-w-lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-rol" size="sm" loading={ocupado}>
            Crear rol
          </Button>
        </>
      }
    >
      <form id="form-rol" onSubmit={crear} className="space-y-3.5">
        <Input
          name="nombre"
          label="Nombre"
          required
          minLength={2}
          maxLength={50}
          placeholder="Ej. Tesorería"
          value={form.nombre}
          onChange={cambiar}
        />
        <Textarea
          name="descripcion"
          label="Descripción"
          rows={3}
          maxLength={200}
          placeholder="De qué se encarga este rol."
          value={form.descripcion}
          onChange={cambiar}
        />
      </form>
    </Modal>
  );
}
