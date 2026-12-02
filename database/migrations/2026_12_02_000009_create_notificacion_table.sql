-- Migration: create_notificacion_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `notificacion` (
  `notificacionId` int NOT NULL AUTO_INCREMENT,
  `tipoNotificacionId` int NOT NULL,
  `fechaCreacion` datetime(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  PRIMARY KEY (`notificacionId`),
  KEY `notificacion_tipoNotificacionId_fkey` (`tipoNotificacionId`),
  CONSTRAINT `notificacion_tipoNotificacionId_fkey` FOREIGN KEY (`tipoNotificacionId`) REFERENCES `tipo_notificacion` (`tipoNotificacionId`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
