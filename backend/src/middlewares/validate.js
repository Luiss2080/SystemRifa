import { z } from 'zod';

// Los mensajes genéricos también salen en español.
z.config(z.locales.es());

/**
 * Middleware de validación con Zod para body, query o params.
 * @param {import('zod').ZodType} schema
 * @param {'body' | 'query' | 'params'} [target='body']
 */
export function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      return next(result.error);
    }
    req[target] = result.data;
    return next();
  };
}

