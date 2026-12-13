-- Migration: create_auditoria_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `auditoria` (
  `auditoriaId` int NOT NULL AUTO_INCREMENT,
  `usuarioId` int DEFAULT NULL,
  `entidad` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `entidadId` int NOT NULL,
  `accion` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `detalle` json DEFAULT NULL,
  `fecha` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`auditoriaId`),
  KEY `auditoria_entidad_entidadId_idx` (`entidad`,`entidadId`),
  KEY `auditoria_usuarioId_fkey` (`usuarioId`),
  CONSTRAINT `auditoria_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`usuarioId`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
