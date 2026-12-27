import { z } from 'zod';

export const MOTIVOS_CONSULTA = ['pago', 'premio', 'rifa', 'organizar', 'cuenta', 'otro'];
export const ESTADOS_CONSULTA = ['NUEVA', 'EN_PROCESO', 'RESUELTA'];

const TELEFONO = /^\+?[\d\s-]{7,20}$/;

export const crearConsultaSchema = z.object({
  nombre: z.string().trim().min(2, 'Escribe tu nombre.').max(120),
  contacto: z
    .string()
    .trim()
    .max(120)
    .refine((v) => TELEFONO.test(v) || z.string().email().safeParse(v).success, {
      message: 'Escribe un correo o un celular válido.'
    }),
  motivo: z.enum(MOTIVOS_CONSULTA),
  mensaje: z.string().trim().min(10, 'Escribe al menos 10 letras.').max(2000),
  // Campo oculto en el formulario: solo lo completan los robots.
  sitioWeb: z.string().max(200).optional()
});

const pagina = {
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
};

export const misConsultasQuerySchema = z.object(pagina);

export const listarConsultasQuerySchema = z.object({
  ...pagina,
  estado: z.enum(ESTADOS_CONSULTA).optional(),
  motivo: z.enum(MOTIVOS_CONSULTA).optional(),
  search: z.string().trim().max(120).optional(),
  orden: z.enum(['recientes', 'antiguas']).default('recientes')
});

export const atenderConsultaSchema = z
  .object({
    estado: z.enum(ESTADOS_CONSULTA).optional(),
    notaInterna: z.string().trim().max(2000).nullable().optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Debe enviar al menos un campo para actualizar.'
  });
