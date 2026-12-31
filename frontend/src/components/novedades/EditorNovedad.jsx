import { useQuery } from '@tanstack/react-query';
import { Camera, Eye, HandCoins, Newspaper } from 'lucide-react';
import { actualizarNovedad, crearNovedad, getNovedadGestion } from '../../features/novedades/novedadesApi.js';
import { useAccion } from '../../hooks/useAccion.js';
import { Button } from '../ui/Button.jsx';
import { ErrorState } from '../ui/Feedback.jsx';
import { Modal } from '../ui/Modal.jsx';
import { TableSkeleton } from '../ui/Skeleton.jsx';
import { FormularioNovedad } from './FormularioNovedad.jsx';

const FORM = 'form-novedad';

/** Alta o edición. Al editar carga antes la novedad completa, con su foto. */
export function EditorNovedad({ id, onClose }) {
  const [ocupado, ejecutar] = useAccion([['novedades'], ['novedades-gestion']]);
  const { data, isError, refetch } = useQuery({
    queryKey: ['novedad-editada', id],
    queryFn: () => getNovedadGestion(id),
    enabled: Boolean(id),
    // El formulario parte de lo guardado, no de una copia anterior.
    gcTime: 0,
  });
  const lista = !id || data;

  async function guardar(cuerpo) {
    const listo = await ejecutar(() => (id ? actualizarNovedad(id, cuerpo) : crearNovedad(cuerpo)), {
      exito: [
        id ? 'Novedad actualizada' : 'Novedad guardada',
        cuerpo.publicada ? 'Ya se ve en la web.' : 'Está oculta por ahora.',
      ],
      error: 'No se pudo guardar',
    });
    if (listo) onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      closeOnBackdrop={false}
      icon={Newspaper}
      maxWidth="max-w-6xl"
      badge="Novedades"
      title={id ? 'Editar novedad' : 'Nueva novedad'}
      description="Cuenta qué se hizo y muestra la evidencia."
      datos={[
        [Camera, 'Foto', 'JPG, PNG o WebP'],
        [HandCoins, 'Monto usado', 'Da confianza a quien aportó'],
        [Eye, 'Publicación', 'Puedes dejarla oculta'],
      ]}
      footer={
        <>
          <Button variant="secondary" size="sm" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM} size="sm" loading={ocupado} disabled={ocupado || !lista}>
            {id ? 'Guardar cambios' : 'Guardar novedad'}
          </Button>
        </>
      }
    >
      {isError && <ErrorState onRetry={refetch} />}
      {!lista && !isError && <TableSkeleton rows={4} />}
      {lista && <FormularioNovedad formId={FORM} inicial={data?.novedad} onGuardar={guardar} />}
    </Modal>
  );
}
