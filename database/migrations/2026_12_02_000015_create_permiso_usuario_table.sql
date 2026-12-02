-- Migration: create_permiso_usuario_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `permiso_usuario` (
  `usuarioId` int NOT NULL,
  `permisoId` int NOT NULL,
  PRIMARY KEY (`usuarioId`,`permisoId`),
  KEY `permiso_usuario_permisoId_fkey` (`permisoId`),
  CONSTRAINT `permiso_usuario_permisoId_fkey` FOREIGN KEY (`permisoId`) REFERENCES `permiso` (`permisoId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `permiso_usuario_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`usuarioId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
