import { Braces, Pencil, Power } from 'lucide-react';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { evento, nombreVariable } from './plantillas.js';
import { VistaPlantilla } from './VistaPlantilla.jsx';

/** Ventana «Ver» de una plantilla: el aviso tal como llega. */
export function FichaPlantilla({ tipo, onClose, onEditar }) {
  const { codigo, plantillaTitulo, plantillaMensaje, estaActivo } = tipo;
  const variables = tipo.variables || [];
  const { nombre, icono } = evento(codigo);
  return (
    <Modal
      open
      onClose={onClose}
      icon={icono}
      badge="Plantilla de aviso"
      title={nombre}
      datos={[
        [Power, 'Estado', estaActivo ? 'Se envía' : 'En pausa'],
        [Braces, 'Datos que completa', variables.map(nombreVariable).join(', ') || 'Ninguno'],
      ]}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button onClick={onEditar}>
            <Pencil /> Editar plantilla
          </Button>
        </>
      }
    >
      <h4 className="mb-2.5 text-center text-sm font-extrabold">Así llega a cada cuenta</h4>
      <VistaPlantilla
        codigo={codigo}
        titulo={plantillaTitulo}
        mensaje={plantillaMensaje}
        variables={variables}
        className="bg-(--acento)/12"
      />
    </Modal>
  );
}
