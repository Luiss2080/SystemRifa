import { useState } from 'react';
import { Eye, Gift, PackageCheck, Ticket } from 'lucide-react';
import { registrarEntregaPremioApi } from '../../features/panel/panelApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { Button } from '../ui/Button.jsx';
import { Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { clavesRifa } from './claves.js';

export function EntregaModal({ rifaId, premio, onClose }) {
  const [datos, setDatos] = useState('');
  const [ocupado, ejecutar] = useAccion(clavesRifa(rifaId));

  async function registrar(e) {
    e.preventDefault();
    const listo = await ejecutar(
      () =>
        registrarEntregaPremioApi(premio.premioId, {
          reclamado: true,
          datosEntrega: datos.trim() || null,
        }),
      {
        exito: ['Entrega registrada', 'El resultado público ya la muestra.'],
        error: 'No se pudo registrar la entrega',
      }
    );
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Registrar la entrega"
      description="Deja constancia de que el premio llegó a quien ganó."
      datos={[
        [Gift, 'Premio', premio.nombre],
        [Ticket, 'Número ganador', premio.numeroTicketGanador],
        [Eye, 'Al confirmar', 'Se ve en el resultado público'],
      ]}
      badge="Entrega de premio"
      icon={PackageCheck}
      tone="verde"
      maxWidth="max-w-lg"
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form="entrega" size="sm" loading={ocupado}>
            Confirmar entrega
          </Button>
        </>
      }
    >
      <form id="entrega" onSubmit={registrar}>
        <Textarea
          id="entrega-datos"
          label="Datos de la entrega (opcional)"
          rows={6}
          maxLength={2000}
          placeholder="Fecha, lugar y quién recibió el premio"
          helperText="No se muestran en la página pública."
          value={datos}
          onChange={(e) => setDatos(e.target.value)}
        />
      </form>
    </Modal>
  );
}
