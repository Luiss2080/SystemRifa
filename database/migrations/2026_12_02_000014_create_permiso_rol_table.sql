-- Migration: create_permiso_rol_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `permiso_rol` (
  `rolId` int NOT NULL,
  `permisoId` int NOT NULL,
  PRIMARY KEY (`rolId`,`permisoId`),
  KEY `permiso_rol_permisoId_fkey` (`permisoId`),
  CONSTRAINT `permiso_rol_permisoId_fkey` FOREIGN KEY (`permisoId`) REFERENCES `permiso` (`permisoId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `permiso_rol_rolId_fkey` FOREIGN KEY (`rolId`) REFERENCES `rol` (`rolId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
