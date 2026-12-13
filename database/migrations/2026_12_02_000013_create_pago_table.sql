-- Migration: create_pago_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `pago` (
  `pagoId` int NOT NULL AUTO_INCREMENT,
  `rifaId` int NOT NULL,
  `usuarioId` int NOT NULL,
  `verificadoPorId` int DEFAULT NULL,
  `monto` decimal(10,2) NOT NULL,
  `metodo` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `referencia` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado` enum('PENDIENTE','CONFIRMADO','RECHAZADO') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'PENDIENTE',
  `fecha` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`pagoId`),
  KEY `pago_usuarioId_fkey` (`usuarioId`),
  KEY `pago_verificadoPorId_fkey` (`verificadoPorId`),
  KEY `pago_rifaId_estado_idx` (`rifaId`,`estado`),
  KEY `pago_estado_rifaId_idx` (`estado`,`rifaId`),
  CONSTRAINT `pago_rifaId_fkey` FOREIGN KEY (`rifaId`) REFERENCES `rifa` (`rifaId`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `pago_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`usuarioId`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `pago_verificadoPorId_fkey` FOREIGN KEY (`verificadoPorId`) REFERENCES `usuario` (`usuarioId`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
