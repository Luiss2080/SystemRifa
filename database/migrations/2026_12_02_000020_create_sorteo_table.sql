-- Migration: create_sorteo_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `sorteo` (
  `sorteoId` int NOT NULL AUTO_INCREMENT,
  `rifaId` int NOT NULL,
  `ticketGanadorId` int NOT NULL,
  `realizadoPorId` int NOT NULL,
  `fecha` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `observacion` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`sorteoId`),
  UNIQUE KEY `sorteo_rifaId_key` (`rifaId`),
  UNIQUE KEY `sorteo_ticketGanadorId_key` (`ticketGanadorId`),
  KEY `sorteo_realizadoPorId_fkey` (`realizadoPorId`),
  CONSTRAINT `sorteo_realizadoPorId_fkey` FOREIGN KEY (`realizadoPorId`) REFERENCES `usuario` (`usuarioId`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `sorteo_rifaId_fkey` FOREIGN KEY (`rifaId`) REFERENCES `rifa` (`rifaId`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `sorteo_ticketGanadorId_fkey` FOREIGN KEY (`ticketGanadorId`) REFERENCES `ticket` (`ticketId`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
