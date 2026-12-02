-- Migration: create_notificacion_usuario_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `notificacion_usuario` (
  `notificacionId` int NOT NULL,
  `usuarioId` int NOT NULL,
  `titulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mensaje` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `leida` tinyint(1) NOT NULL DEFAULT '0',
  `eliminada` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`notificacionId`,`usuarioId`),
  KEY `notificacion_usuario_usuarioId_fkey` (`usuarioId`),
  CONSTRAINT `notificacion_usuario_notificacionId_fkey` FOREIGN KEY (`notificacionId`) REFERENCES `notificacion` (`notificacionId`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `notificacion_usuario_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`usuarioId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
