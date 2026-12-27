import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { guardarAjusteApi, restablecerAjusteApi } from '../../features/atencion/atencionApi.js';
import { extraerErrorApi } from '../../utils/apiError.js';
import { useToast } from '../ui/Toast.jsx';

/** Estado de una sección de Ajustes: valor, errores por campo, guardar y restablecer. */
export function useFormularioAjuste(clave, inicial, guardado) {
  const [valor, setValor] = useState(guardado ?? inicial);
  const [errores, setErrores] = useState({});
  const [ocupado, setOcupado] = useState(false);
  const cliente = useQueryClient();
  const toast = useToast();

  async function intentar(accion, exito) {
    setOcupado(true);
    try {
      await accion();
      setErrores({});
      toast.success(...exito);
      await cliente.invalidateQueries({ queryKey: ['ajustes'] });
    } catch (err) {
      const { message, details } = extraerErrorApi(err);
      const lista = Array.isArray(details) ? details : [];
      setErrores(Object.fromEntries(lista.map(({ path, message: m }) => [path.split('.')[0], m])));
      toast.error('No se guardó', lista[0]?.message ?? message);
    } finally {
      setOcupado(false);
    }
  }

  return {
    valor,
    errores,
    ocupado,
    guardado: Boolean(guardado),
    cambiado: JSON.stringify(valor) !== JSON.stringify(guardado ?? inicial),
    cambiar: (campo, nuevo) => setValor((v) => ({ ...v, [campo]: nuevo })),
    guardar: (e) => {
      e.preventDefault();
      return intentar(async () => {
        const { valor: limpio } = await guardarAjusteApi(clave, valor);
        setValor(limpio);
      }, ['Ajustes guardados', 'Ya se usan en la web.']);
    },
    restablecer: () =>
      intentar(async () => {
        await restablecerAjusteApi(clave);
        setValor(inicial);
      }, ['Sección restablecida', 'La web vuelve a los valores iniciales.']),
  };
}
