import { z } from 'zod';

const IMAGEN = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/;
const MAXIMO_IMAGEN = 700_000;

const texto = (maximo) => z.string().trim().max(maximo).default('');

/** Enlace https de una red social concreta, o vacío. */
const red = (dominio) =>
  texto(200).refine(
    (v) => {
      if (!v) return true;
      try {
        const { protocol, hostname } = new URL(v);
        return protocol === 'https:' && (hostname === dominio || hostname.endsWith(`.${dominio}`));
      } catch {
        return false;
      }
    },
    { message: `Pega un enlace https de ${dominio}.` }
  );

/** Horas de apertura y cierre, o `null` si ese día no se atiende. */
const turno = z
  .tuple([z.number().int().min(0).max(23), z.number().int().min(1).max(24)])
  .refine(([abre, cierra]) => cierra > abre, {
    message: 'El cierre debe ser después de la apertura.'
  })
  .nullable();

const fecha = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha no es válida.')
  .or(z.literal(''))
  .default('');

/** Lista blanca: cada clave de la tabla `ajuste` con la forma exacta de su valor. */
export const ESQUEMAS_AJUSTE = {
  cobro: z
    .object({
      qr: z
        .string()
        .max(MAXIMO_IMAGEN, 'La imagen es demasiado grande.')
        .refine((v) => v === '' || IMAGEN.test(v), { message: 'La imagen debe ser PNG, JPG o WebP.' })
        .default(''),
      banco: texto(80),
      titular: texto(120),
      cuenta: texto(40).refine((v) => /^[\d\s-]*$/.test(v), {
        message: 'La cuenta solo puede tener números, espacios y guiones.'
      }),
      instrucciones: texto(500)
    })
    .strict()
    .refine((c) => c.qr || (c.banco && c.titular && c.cuenta), {
      message: 'Carga el QR o completa banco, titular y número de cuenta.',
      path: ['cuenta']
    }),
  contacto: z
    .object({
      whatsapp: z
        .string()
        .trim()
        .regex(/^\d{8,15}$/, 'Escribe solo números, con el código del país.'),
      correo: z.string().trim().max(120).email('El correo no es válido.'),
      ciudad: z.string().trim().min(3, 'Escribe la dirección o la ciudad.').max(160),
      horario: z.object({ semana: turno, sabado: turno, domingo: turno }).strict(),
      facebook: red('facebook.com'),
      instagram: red('instagram.com'),
      tiktok: red('tiktok.com'),
      x: red('x.com')
    })
    .strict(),
  anuncio: z
    .object({
      texto: z.string().trim().min(5, 'Escribe el anuncio.').max(160),
      // Solo rutas de la propia web: «//otro.sitio» no pasa.
      enlace: texto(200).refine((v) => v === '' || /^\/(?![/\\])/.test(v), {
        message: 'Usa una página de la web, por ejemplo /explorar.'
      }),
      boton: texto(30),
      color: z.enum(['verde', 'ambar', 'petroleo']),
      desde: fecha,
      hasta: fecha,
      activo: z.boolean()
    })
    .strict()
    .refine((a) => !a.desde || !a.hasta || a.hasta >= a.desde, {
      message: 'La fecha final debe ser igual o posterior a la inicial.',
      path: ['hasta']
    })
};

export const CLAVES_AJUSTE = Object.keys(ESQUEMAS_AJUSTE);

export const claveParamSchema = z.object({ clave: z.enum(CLAVES_AJUSTE) });
