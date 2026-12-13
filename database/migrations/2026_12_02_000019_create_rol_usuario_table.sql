-- Migration: create_rol_usuario_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `rol_usuario` (
  `usuarioId` int NOT NULL,
  `rolId` int NOT NULL,
  PRIMARY KEY (`usuarioId`,`rolId`),
  KEY `rol_usuario_rolId_fkey` (`rolId`),
  CONSTRAINT `rol_usuario_rolId_fkey` FOREIGN KEY (`rolId`) REFERENCES `rol` (`rolId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `rol_usuario_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`usuarioId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
