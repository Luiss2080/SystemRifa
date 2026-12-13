-- Migration: create_rifa_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `rifa` (
  `rifaId` int NOT NULL AUTO_INCREMENT,
  `usuarioCreadorId` int NOT NULL,
  `rifaSolicitadaId` int DEFAULT NULL,
  `causaId` int DEFAULT NULL,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `precioTicket` decimal(10,2) NOT NULL,
  `cantidadTickets` int NOT NULL,
  `fechaInicio` datetime(3) NOT NULL,
  `fechaFin` datetime(3) NOT NULL,
  `estado` enum('ACTIVA','EXTENDIDA','FINALIZADA') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'ACTIVA',
  PRIMARY KEY (`rifaId`),
  UNIQUE KEY `rifa_rifaSolicitadaId_key` (`rifaSolicitadaId`),
  KEY `rifa_usuarioCreadorId_fkey` (`usuarioCreadorId`),
  KEY `rifa_causaId_fkey` (`causaId`),
  KEY `rifa_estado_fechaFin_idx` (`estado`,`fechaFin`),
  CONSTRAINT `rifa_causaId_fkey` FOREIGN KEY (`causaId`) REFERENCES `causa_solidaria` (`causaId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `rifa_rifaSolicitadaId_fkey` FOREIGN KEY (`rifaSolicitadaId`) REFERENCES `rifa_solicitada` (`rifaSolicitadaId`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `rifa_usuarioCreadorId_fkey` FOREIGN KEY (`usuarioCreadorId`) REFERENCES `usuario` (`usuarioId`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
