-- Migration: create_historial_permiso_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `historial_permiso` (
  `historialPermisoId` int NOT NULL AUTO_INCREMENT,
  `usuarioAdminId` int DEFAULT NULL,
  `usuarioAfectadoId` int DEFAULT NULL,
  `rolAfectadoId` int DEFAULT NULL,
  `permisoId` int DEFAULT NULL,
  `operacion` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`historialPermisoId`),
  KEY `historial_permiso_usuarioAdminId_fkey` (`usuarioAdminId`),
  KEY `historial_permiso_usuarioAfectadoId_fkey` (`usuarioAfectadoId`),
  KEY `historial_permiso_rolAfectadoId_fkey` (`rolAfectadoId`),
  KEY `historial_permiso_permisoId_fkey` (`permisoId`),
  CONSTRAINT `historial_permiso_permisoId_fkey` FOREIGN KEY (`permisoId`) REFERENCES `permiso` (`permisoId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `historial_permiso_rolAfectadoId_fkey` FOREIGN KEY (`rolAfectadoId`) REFERENCES `rol` (`rolId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `historial_permiso_usuarioAdminId_fkey` FOREIGN KEY (`usuarioAdminId`) REFERENCES `usuario` (`usuarioId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `historial_permiso_usuarioAfectadoId_fkey` FOREIGN KEY (`usuarioAfectadoId`) REFERENCES `usuario` (`usuarioId`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
