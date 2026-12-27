import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useToast } from '../components/ui/Toast.jsx';
import { extraerErrorApi } from '../utils/apiError.js';

/**
 * Ejecuta un cambio en la API: avisa del resultado y refresca las consultas de `claves`.
 * `ejecutar` devuelve la respuesta, o `null` si falló.
 */
export function useAccion(claves) {
  const [ocupado, setOcupado] = useState(false);
  const queryClient = useQueryClient();
  const toast = useToast();

  async function ejecutar(accion, { exito, error = 'No se pudo completar' }) {
    setOcupado(true);
    try {
      const respuesta = await accion();
      claves.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
      if (exito) toast.success(...exito);
      return respuesta ?? {};
    } catch (err) {
      toast.error(error, extraerErrorApi(err).message);
      return null;
    } finally {
      setOcupado(false);
    }
  }

  return [ocupado, ejecutar];
}
