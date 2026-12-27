import { z } from 'zod';
import { leerImagen, MAX_IMAGEN_BYTES } from '../utils/imagen.js';

const TIPOS = ['AVANCE', 'ENTREGA', 'AGRADECIMIENTO', 'ANUNCIO'];

const idOpcional = z.coerce.number().int().positive();
const idNulo = z.number().int().positive().nullable().optional();

const imagenSchema = z
  .string()
  .superRefine((valor, ctx) => {
    const imagen = leerImagen(valor);
    if (!imagen) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'La foto debe ser un archivo JPG, PNG o WebP.'
      });
    } else if (imagen.bytes.length > MAX_IMAGEN_BYTES) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'La foto no puede pesar más de 400 KB.' });
    }
  })
  .nullable()
  .optional();

const montoSchema = z
  .union([z.number(), z.string().trim().min(1)])
  .transform(Number)
  .pipe(
    z
      .number({ invalid_type_error: 'El monto no es válido.' })
      .positive('El monto debe ser mayor a 0.')
      .max(9_999_999_999, 'El monto es demasiado alto.')
  )
  .transform((n) => n.toFixed(2))
  .nullable()
  .optional();

const campos = {
  tipo: z.enum(TIPOS),
  titulo: z.string().trim().min(5, 'El título necesita al menos 5 caracteres.').max(140),
  contenido: z.string().trim().min(10, 'Cuenta un poco más.').max(5000),
  causaId: idNulo,
  rifaId: idNulo,
  montoUsado: montoSchema,
  imagen: imagenSchema,
  publicada: z.boolean()
};

export const crearNovedadSchema = z.object({
  ...campos,
  tipo: campos.tipo.default('AVANCE'),
  publicada: campos.publicada.default(true)
});

export const actualizarNovedadSchema = z
  .object(campos)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.'
  });

const paginacion = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  causa: idOpcional.optional(),
  rifa: idOpcional.optional(),
  tipo: z.enum(TIPOS).optional()
};

export const listarNovedadesQuerySchema = z.object(paginacion);

export const gestionNovedadesQuerySchema = z.object({
  ...paginacion,
  estado: z.enum(['PUBLICADA', 'OCULTA']).optional()
});
