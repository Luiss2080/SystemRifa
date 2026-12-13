-- Migration: create_rifa_solicitada_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `rifa_solicitada` (
  `rifaSolicitadaId` int NOT NULL AUTO_INCREMENT,
  `usuarioId` int NOT NULL,
  `causaId` int DEFAULT NULL,
  `revisadoPorId` int DEFAULT NULL,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `precioTicket` decimal(10,2) NOT NULL,
  `cantidadTickets` int NOT NULL,
  `fechaInicio` datetime(3) NOT NULL,
  `fechaFin` datetime(3) NOT NULL,
  `fechaSolicitud` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  `estado` enum('REVISION','ESPERANDO_PAGO','PAGO_CONFIRMADO','APROBADA','RECHAZADA') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'REVISION',
  `referenciaPago` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `observacion` text COLLATE utf8mb4_unicode_ci,
  `fechaResolucion` datetime(3) DEFAULT NULL,
  PRIMARY KEY (`rifaSolicitadaId`),
  KEY `rifa_solicitada_usuarioId_idx` (`usuarioId`),
  KEY `rifa_solicitada_estado_idx` (`estado`),
  KEY `rifa_solicitada_revisadoPorId_fkey` (`revisadoPorId`),
  KEY `rifa_solicitada_causaId_fkey` (`causaId`),
  CONSTRAINT `rifa_solicitada_causaId_fkey` FOREIGN KEY (`causaId`) REFERENCES `causa_solidaria` (`causaId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `rifa_solicitada_revisadoPorId_fkey` FOREIGN KEY (`revisadoPorId`) REFERENCES `usuario` (`usuarioId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `rifa_solicitada_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`usuarioId`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
