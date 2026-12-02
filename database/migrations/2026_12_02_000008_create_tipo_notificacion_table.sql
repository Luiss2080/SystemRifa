-- Migration: create_tipo_notificacion_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `tipo_notificacion` (
  `tipoNotificacionId` int NOT NULL AUTO_INCREMENT,
  `codigo` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `plantillaTitulo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `plantillaMensaje` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `variables` json DEFAULT NULL,
  `estaActivo` tinyint(1) NOT NULL DEFAULT '1',
  PRIMARY KEY (`tipoNotificacionId`),
  UNIQUE KEY `tipo_notificacion_codigo_key` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
