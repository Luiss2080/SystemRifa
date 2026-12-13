-- Migration: create_premio_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `premio` (
  `premioId` int NOT NULL AUTO_INCREMENT,
  `rifaId` int NOT NULL,
  `ticketGanadorId` int DEFAULT NULL,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `valor` decimal(12,2) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `reclamado` tinyint(1) NOT NULL DEFAULT '0',
  `datosEntrega` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`premioId`),
  UNIQUE KEY `premio_ticketGanadorId_key` (`ticketGanadorId`),
  KEY `premio_rifaId_fkey` (`rifaId`),
  CONSTRAINT `premio_rifaId_fkey` FOREIGN KEY (`rifaId`) REFERENCES `rifa` (`rifaId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `premio_ticketGanadorId_fkey` FOREIGN KEY (`ticketGanadorId`) REFERENCES `ticket` (`ticketId`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
