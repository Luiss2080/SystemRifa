import { prisma } from '../../src/config/prisma.js';
import { env } from '../../src/config/env.js';
import { runSeed } from '../../prisma/seed.js';
import { resetRateLimiters } from '../../src/middlewares/rateLimit.js';
import { invalidateAllPermissions } from '../../src/utils/permissionCache.js';

/**
 * Limpia todas las tablas de la base de datos de pruebas (excluyendo _prisma_migrations),
 * reinicia los limitadores de tasa y la caché de permisos, y vuelve a ejecutar el seed base.
 */
export async function resetDb() {
  if (env.NODE_ENV !== 'test') {
    throw new Error('resetDb solo puede ejecutarse en entorno test.');
  }

  resetRateLimiters();
  invalidateAllPermissions();

  const tables = await prisma.$queryRaw`
    SELECT TABLE_NAME AS tableName
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_type = 'BASE TABLE'
      AND TABLE_NAME <> '_prisma_migrations'
  `;

  if (tables.length > 0) {
    // La sesión sin claves foráneas vale solo para su conexión: la transacción asegura que sea la misma.
    await prisma.$transaction(
      async (conexion) => {
        await conexion.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 0');
        try {
          for (const { tableName } of tables) {
            await conexion.$executeRawUnsafe(`TRUNCATE TABLE \`${tableName}\``);
          }
        } finally {
          await conexion.$executeRawUnsafe('SET FOREIGN_KEY_CHECKS = 1');
        }
      },
      { timeout: 20_000 }
    );
  }

  await runSeed(prisma);
}
