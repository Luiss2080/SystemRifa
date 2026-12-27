import { z } from 'zod';

const estados = ['PENDIENTE', 'PUBLICADO', 'OCULTO'];
const idPositivo = z.coerce.number().int().positive();

export const rifaIdParamSchema = z.object({ rifaId: idPositivo });

export const crearApoyoSchema = z.object({
  causaId: idPositivo,
  texto: z
    .string()
    .trim()
    .min(5, 'Escribe al menos 5 caracteres.')
    .max(280, 'El mensaje no puede superar los 280 caracteres.')
});

export const listarApoyosPublicosQuerySchema = z.object({
  causaId: idPositivo.optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20)
});

export const listarApoyosQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  estado: z.enum(estados).optional()
});

export const moderarApoyoSchema = z.object({ estado: z.enum(['PUBLICADO', 'OCULTO']) });
