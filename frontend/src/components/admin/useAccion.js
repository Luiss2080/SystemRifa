import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '../ui/Toast.jsx';
import { extraerErrorApi } from '../../utils/apiError.js';

/**
 * Ejecuta un cambio en la API: avisa el resultado y renueva las consultas de `claves`.
 * `ejecutar` devuelve `true` si salió bien.
 */
export function useAccion(...claves) {
  const [ocupado, setOcupado] = useState(false);
  const queryClient = useQueryClient();
  const toast = useToast();

  async function ejecutar(accion, exito, detalle) {
    setOcupado(true);
    try {
      await accion();
      await Promise.all(
        claves.map((clave) => queryClient.invalidateQueries({ queryKey: [clave] }))
      );
      toast.success(exito, detalle);
      return true;
    } catch (err) {
      toast.error('No se pudo completar', extraerErrorApi(err).message);
      return false;
    } finally {
      setOcupado(false);
    }
  }

  return { ejecutar, ocupado };
}
