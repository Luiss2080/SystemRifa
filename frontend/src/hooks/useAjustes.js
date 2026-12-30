import { useQuery } from '@tanstack/react-query';
import { CONTACTO, crearEnlaceWhatsApp, telefonoLegible } from '../datos/contacto.js';
import { getAjustesApi, getCobroApi } from '../features/atencion/atencionApi.js';
import { textoHorario } from '../utils/horario.js';

const CINCO_MINUTOS = 5 * 60_000;

/** Contacto y anuncio del sitio. Sin valores guardados usa los de `datos/contacto.js`. */
export function useAjustes() {
  const { data } = useQuery({
    queryKey: ['ajustes'],
    queryFn: getAjustesApi,
    staleTime: CINCO_MINUTOS,
  });
  const contacto = data?.contacto ?? CONTACTO;
  return {
    contacto: {
      ...contacto,
      telefono: telefonoLegible(contacto.whatsapp),
      textoHorario: textoHorario(contacto.horario),
    },
    anuncio: data?.anuncio ?? null,
    enlaceWhatsApp: (mensaje) => crearEnlaceWhatsApp(contacto.whatsapp, mensaje),
  };
}

/** Datos para cobrar, solo con sesión. Es `null` mientras administración no los cargue. */
export function useCobro() {
  const { data } = useQuery({
    queryKey: ['ajustes', 'cobro'],
    queryFn: getCobroApi,
    staleTime: CINCO_MINUTOS,
  });
  return data?.cobro ?? null;
}
