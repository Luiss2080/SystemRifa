/** Contacto que se usa mientras administración no guarde otro en Ajustes. */
export const CONTACTO = {
  ciudad: 'Santa Cruz de la Sierra, Bolivia',
  correo: 'soporte@rifassolidarias.bo',
  whatsapp: '59170020004',
  /** Horas de apertura y cierre; `null` es un día sin atención. */
  horario: { semana: [8, 19], sabado: [8, 14], domingo: null },
  facebook: '',
  instagram: '',
  tiktok: '',
  x: '',
};

export function crearEnlaceWhatsApp(
  numero,
  mensaje = 'Hola, tengo una consulta sobre Rifas Solidarias.'
) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}`;
}

/** «59170020004» pasa a «+591 700 20004». */
export function telefonoLegible(numero) {
  return `+${numero.replace(/^(591)(\d{3})(\d+)$/, '$1 $2 $3')}`;
}
