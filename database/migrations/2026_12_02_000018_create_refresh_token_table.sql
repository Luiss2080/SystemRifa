-- Migration: create_refresh_token_table
-- Base: rifas
SET FOREIGN_KEY_CHECKS=0;

CREATE TABLE IF NOT EXISTS `refresh_token` (
  `refreshTokenId` int NOT NULL AUTO_INCREMENT,
  `usuarioId` int NOT NULL,
  `tokenHash` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiraEn` datetime(3) NOT NULL,
  `revocado` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`refreshTokenId`),
  UNIQUE KEY `refresh_token_tokenHash_key` (`tokenHash`),
  KEY `refresh_token_usuarioId_idx` (`usuarioId`),
  CONSTRAINT `refresh_token_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario` (`usuarioId`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS=1;
