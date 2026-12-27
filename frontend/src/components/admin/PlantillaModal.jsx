import { useRef, useState } from 'react';
import { Eye, Mail, Plus } from 'lucide-react';
import {
  actualizarTipoNotificacionApi,
  crearTipoNotificacionApi,
} from '../../features/panel/panelApi.js';
import { Button } from '../ui/Button.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Interruptor } from './Interruptor.jsx';
import { evento, nombreVariable, VARIABLES, variablesInvalidas } from './plantillas.js';
import { useAccion } from '../../hooks/useAccion.js';
import { VistaPlantilla } from './VistaPlantilla.jsx';

/** Editor de un aviso con su vista previa al lado. */
export function PlantillaModal({ tipo, onClose }) {
  const [form, setForm] = useState({
    codigo: tipo?.codigo ?? '',
    plantillaTitulo: tipo?.plantillaTitulo ?? '',
    plantillaMensaje: tipo?.plantillaMensaje ?? '',
    estaActivo: tipo?.estaActivo ?? true,
  });
  const campos = { plantillaTitulo: useRef(null), plantillaMensaje: useRef(null) };
  const usado = useRef(false);
  const [enfocado, setEnfocado] = useState('plantillaMensaje');
  const [ocupado, ejecutar] = useAccion([['admin-plantillas']]);

  const variables = tipo ? tipo.variables || [] : Object.keys(VARIABLES);
  const invalidas = {
    plantillaTitulo: variablesInvalidas(form.plantillaTitulo, variables),
    plantillaMensaje: variablesInvalidas(form.plantillaMensaje, variables),
  };
  const hayErrores = Object.values(invalidas).some((lista) => lista.length > 0);
  const error = (campo) =>
    invalidas[campo].length > 0 ? `Variable no admitida: ${invalidas[campo].join(', ')}` : undefined;

  const cambiar = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  /** Escribe la variable donde quedó el cursor o, si no se tocó ningún campo, al final. */
  function insertar(variable) {
    const nodo = campos[enfocado].current;
    const texto = form[enfocado];
    const desde = usado.current ? nodo.selectionStart : texto.length;
    const hasta = usado.current ? nodo.selectionEnd : desde;
    const marca = `{${variable}}`;
    setForm((f) => ({ ...f, [enfocado]: texto.slice(0, desde) + marca + texto.slice(hasta) }));
    requestAnimationFrame(() => {
      nodo.focus();
      nodo.setSelectionRange(desde + marca.length, desde + marca.length);
    });
  }

  async function guardar(e) {
    e.preventDefault();
    const datos = {
      plantillaTitulo: form.plantillaTitulo.trim(),
      plantillaMensaje: form.plantillaMensaje.trim(),
      estaActivo: form.estaActivo,
    };
    const usadas = variables.filter((v) =>
      `${datos.plantillaTitulo} ${datos.plantillaMensaje}`.includes(`{${v}}`)
    );
    const listo = await ejecutar(() =>
        tipo
          ? actualizarTipoNotificacionApi(tipo.tipoNotificacionId, datos)
          : crearTipoNotificacionApi({
              ...datos,
              codigo: form.codigo.trim().toUpperCase(),
              variables: usadas,
            }), { exito: [tipo ? 'Plantilla guardada' : 'Plantilla creada'] });
    if (listo) onClose();
  }

  const propsCampo = (name) => ({
    name,
    ref: campos[name],
    value: form[name],
    required: true,
    error: error(name),
    onChange: cambiar,
    onFocus: () => {
      usado.current = true;
      setEnfocado(name);
    },
  });

  return (
    <Modal
      open
      onClose={onClose}
      icon={Mail}
      badge="Plantillas"
      title={tipo ? evento(tipo.codigo).nombre : 'Nueva plantilla'}
      description="Texto del aviso que recibe cada cuenta."
      maxWidth="max-w-4xl"
      footer={
        <>
          <span className="mr-auto flex items-center gap-2 text-xs font-bold">
            <Interruptor
              activo={form.estaActivo}
              etiqueta="Enviar este aviso"
              onChange={(estaActivo) => setForm((f) => ({ ...f, estaActivo }))}
            />
            {form.estaActivo ? 'Se envía' : 'En pausa'}
          </span>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="form-plantilla" size="sm" loading={ocupado} disabled={hayErrores}>
            Guardar
          </Button>
        </>
      }
    >
      <div className="grid gap-5 md:grid-cols-2">
        <form id="form-plantilla" onSubmit={guardar} className="space-y-3.5">
          {!tipo && (
            <Input
              name="codigo"
              label="Código del evento"
              required
              minLength={3}
              maxLength={60}
              pattern="[A-Za-z0-9_]+"
              title="Letras, números y guion bajo"
              placeholder="Ej. RECORDATORIO_SORTEO"
              helperText="El sistema usa este código para enviar el aviso."
              value={form.codigo}
              onChange={cambiar}
            />
          )}
          <Input label="Título" maxLength={150} {...propsCampo('plantillaTitulo')} />
          <Textarea label="Mensaje" rows={5} {...propsCampo('plantillaMensaje')} />
          <div>
            <p className="mb-1.5 text-[13px] font-bold text-tinta/85">
              Insertar en el {enfocado === 'plantillaTitulo' ? 'título' : 'mensaje'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {variables.map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => insertar(v)}
                  className="flex items-center gap-1 rounded-full bg-ambar/20 px-2.5 py-1 text-xs font-bold text-ambar-oscuro transition hover:-translate-y-0.5 hover:bg-ambar hover:text-tinta"
                >
                  <Plus className="size-3" aria-hidden="true" /> {nombreVariable(v)}
                </button>
              ))}
            </div>
          </div>
        </form>
        <div className="flex flex-col">
          <p className="mb-1.5 flex items-center gap-1.5 text-[13px] font-bold text-tinta/85">
            <Eye className="size-4" /> Vista previa
          </p>
          <VistaPlantilla
            codigo={form.codigo}
            titulo={form.plantillaTitulo}
            mensaje={form.plantillaMensaje}
            variables={variables}
            className="flex-1"
          />
        </div>
      </div>
    </Modal>
  );
}
