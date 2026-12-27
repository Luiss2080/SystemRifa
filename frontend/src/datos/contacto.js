/** Datos de contacto de la plataforma, en un solo lugar. */
export const CONTACTO = {
  ciudad: 'Santa Cruz de la Sierra, Bolivia',
  correo: 'soporte@rifassolidarias.bo',
  telefono: '+591 700 20004',
  whatsapp: '59170020004',
  horario: 'Lunes a viernes, 08:00 a 19:00. Sábados, 08:00 a 14:00.',
};

export function enlaceWhatsApp(mensaje = 'Hola, tengo una consulta sobre Rifas Solidarias.') {
  return `https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}
