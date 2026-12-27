import { z } from 'zod';

const DIAS_MAX_CALENDARIO = 100;
const DIA_MS = 86_400_000;

export const calendarioQuerySchema = z
  .object({
    desde: z.coerce.date({ invalid_type_error: 'La fecha inicial no es válida.' }),
    hasta: z.coerce.date({ invalid_type_error: 'La fecha final no es válida.' })
  })
  .refine(({ desde, hasta }) => hasta > desde, {
    message: 'La fecha final debe ser posterior a la inicial.',
    path: ['hasta']
  })
  .refine(({ desde, hasta }) => hasta - desde <= DIAS_MAX_CALENDARIO * DIA_MS, {
    message: `El período no puede superar ${DIAS_MAX_CALENDARIO} días.`,
    path: ['hasta']
  });

export const ventasQuerySchema = z.object({
  dias: z.coerce.number().int().min(7).max(90).default(14),
  rifaId: z.coerce.number().int().positive().optional()
});

export const participantesQuerySchema = z.object({
  rifaId: z.coerce.number().int().positive().optional()
});
