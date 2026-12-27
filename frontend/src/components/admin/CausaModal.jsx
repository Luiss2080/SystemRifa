import { useState } from 'react';
import { HeartHandshake, Target } from 'lucide-react';
import { actualizarCausaApi, crearCausaApi } from '../../features/panel/panelApi.js';
import { fotoCausa } from '../../datos/fotos.js';
import { temaCausa } from '../../datos/causas.js';
import { formatearBs } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { useAccion } from '../../hooks/useAccion.js';

/** Alta o edición de una causa, con la tarjeta que se verá en la web. */
export function CausaModal({ causa, onClose }) {
  const [form, setForm] = useState({
    nombre: causa?.nombre ?? '',
    descripcion: causa?.descripcion ?? '',
    meta: causa?.meta ?? '',
  });
  const [ocupado, ejecutar] = useAccion([['causas-publicas'], ['reporte-causas']]);
  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  const tema = temaCausa(form);

  async function guardar(e) {
    e.preventDefault();
    const datos = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      meta: form.meta ? Number(form.meta) : null,
    };
    const listo = await ejecutar(() => (causa ? actualizarCausaApi(causa.causaId, datos) : crearCausaApi(datos)), { exito: [causa ? 'Causa actualizada' : 'Causa creada'] });
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      icon={HeartHandshake}
      badge="Causas"
      title={causa ? `Editar ${causa.nombre}` : 'Nueva causa'}
      description="Estos datos se publican en la web."
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-causa" size="sm" loading={ocupado}>
            {causa ? 'Guardar cambios' : 'Crear causa'}
          </Button>
        </>
      }
    >
      <div className="grid gap-5 md:grid-cols-[1.3fr_1fr]">
        <form id="form-causa" onSubmit={guardar} className="space-y-3.5">
          <Input
            name="nombre"
            label="Nombre"
            required
            minLength={2}
            maxLength={120}
            placeholder="Ej. Comedor Infantil Esperanza"
            value={form.nombre}
            onChange={cambiar}
          />
          <Input
            name="meta"
            label="Meta de recaudación (Bs)"
            icon={Target}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Ej. 5000"
            helperText="Déjala vacía si la causa no tiene una meta."
            value={form.meta}
            onChange={cambiar}
          />
          <Textarea
            name="descripcion"
            label="Descripción"
            rows={5}
            maxLength={5000}
            placeholder="A quiénes ayuda y en qué se usará el dinero."
            value={form.descripcion}
            onChange={cambiar}
          />
        </form>
        <div className={`flex flex-col ${tema.acento}`}>
          <p className="mb-1.5 text-[13px] font-bold text-tinta/85">Así se verá</p>
          <article className="relative isolate flex min-h-56 flex-1 flex-col justify-end overflow-hidden rounded-2xl p-4 text-white">
            <img
              src={fotoCausa(tema.id)}
              alt=""
              className="absolute inset-0 -z-20 size-full object-cover"
            />
            <span
              className="absolute inset-0 -z-10 bg-linear-to-t from-tinta via-tinta/65 to-tinta/10"
              aria-hidden="true"
            />
            <span className="mb-2 self-start rounded-full bg-(--acento) px-2.5 py-0.5 text-xs font-bold text-(--sobre-acento)">
              {tema.texto}
            </span>
            <h4 className="font-extrabold">{form.nombre || 'Nombre de la causa'}</h4>
            <p className="line-clamp-3 text-xs text-white/85">
              {form.descripcion || 'Descripción de la causa'}
            </p>
            {Number(form.meta) > 0 && (
              <p className="mt-2 text-sm font-extrabold text-ambar">Meta: {formatearBs(form.meta)}</p>
            )}
          </article>
        </div>
      </div>
    </Modal>
  );
}
