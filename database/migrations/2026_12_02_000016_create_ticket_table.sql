-- Migration: create_ticket_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `ticket` (
  `ticketId` int NOT NULL AUTO_INCREMENT,
  `rifaId` int NOT NULL,
  `usuarioId` int DEFAULT NULL,
  `pagoId` int DEFAULT NULL,
  `numeroTicket` int NOT NULL,
  `estado` enum('DISPONIBLE','RESERVADO','VENDIDO','ANULADO') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'DISPONIBLE',
  `reservadoHasta` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`ticketId`),
  UNIQUE KEY `ticket_rifaId_numeroTicket_key` (`rifaId`,`numeroTicket`),
  KEY `ticket_rifaId_estado_idx` (`rifaId`,`estado`),
  KEY `ticket_usuarioId_fkey` (`usuarioId`),
  KEY `ticket_pagoId_fkey` (`pagoId`),
  KEY `ticket_estado_reservadoHasta_idx` (`estado`,`reservadoHasta`),
  CONSTRAINT `ticket_pagoId_fkey` FOREIGN KEY (`pagoId`) REFERENCES `pago` (`pagoId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `ticket_rifaId_fkey` FOREIGN KEY (`rifaId`) REFERENCES `rifa` (`rifaId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ticket_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`usuarioId`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
