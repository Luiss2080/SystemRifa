-- Migration: create_causa_solidaria_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `causa_solidaria` (
  `causaId` int NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci,
  `meta` decimal(12,2) DEFAULT NULL,
  PRIMARY KEY (`causaId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
