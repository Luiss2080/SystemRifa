import { useState } from 'react';
import { Banknote, Gift } from 'lucide-react';
import { dibujoPremio } from '../../datos/premios.js';
import { actualizarPremioApi, crearPremioApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { formatearBs } from '../../utils/format.js';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { clavesRifa } from './claves.js';

/** Alta y edición de un premio. Sin `premio` crea uno nuevo. */
export function PremioModal({ rifaId, premio, onClose }) {
  const [form, setForm] = useState({
    nombre: premio?.nombre ?? '',
    descripcion: premio?.descripcion ?? '',
    valor: premio?.valor ?? '',
  });
  const [ocupado, ejecutar] = useAccion(clavesRifa(rifaId));
  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));
  const Dibujo = dibujoPremio(form.nombre);

  async function guardar(e) {
    e.preventDefault();
    const cuerpo = {
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim() || null,
      valor: form.valor ? Number(form.valor) : null,
    };
    const listo = await ejecutar(
      () => (premio ? actualizarPremioApi(premio.premioId, cuerpo) : crearPremioApi(rifaId, cuerpo)),
      {
        exito: premio
          ? ['Premio actualizado', 'Los cambios ya se ven en la rifa.']
          : ['Premio agregado', 'Ya aparece en la rifa.'],
        error: 'No se pudo guardar el premio',
      }
    );
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={premio ? 'Editar premio' : 'Agregar un premio'}
      description="Se sortean en el orden en que los cargas."
      badge="Premios"
      icon={Gift}
      tone="amber"
      maxWidth="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="premio" size="sm" variant="amber" loading={ocupado}>
            {premio ? 'Guardar cambios' : 'Agregar premio'}
          </Button>
        </>
      }
    >
      <form
        id="premio"
        onSubmit={guardar}
        className="acento-ambar grid gap-4 sm:grid-cols-[1.6fr_1fr]"
      >
        <div className="space-y-4">
          <Input
            id="premio-nombre"
            label="Nombre del premio"
            icon={Gift}
            required
            minLength={2}
            maxLength={120}
            placeholder="Ej. Televisor de 50 pulgadas"
            value={form.nombre}
            onChange={cambiar('nombre')}
          />
          <Input
            id="premio-valor"
            label="Valor en Bs (opcional)"
            icon={Banknote}
            type="number"
            step="0.01"
            min="0.01"
            value={form.valor}
            onChange={cambiar('valor')}
          />
          <Textarea
            id="premio-descripcion"
            label="Descripción (opcional)"
            maxLength={5000}
            placeholder="Marca, modelo o condiciones de entrega"
            value={form.descripcion}
            onChange={cambiar('descripcion')}
          />
        </div>
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl bg-(--acento) p-4 text-center text-(--sobre-acento)">
          <span className="flex size-24 animate-flotar items-center justify-center rounded-3xl bg-white shadow-lg">
            <Dibujo className="size-14" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <strong className="line-clamp-2 font-titulo leading-tight font-extrabold">
            {form.nombre.trim() || 'Tu premio'}
          </strong>
          {form.valor && <span className="text-sm font-bold">{formatearBs(form.valor)}</span>}
        </div>
      </form>
    </Modal>
  );
}
