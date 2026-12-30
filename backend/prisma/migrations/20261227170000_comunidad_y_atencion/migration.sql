-- CreateTable
CREATE TABLE `favorito` (
    `usuarioId` INTEGER NOT NULL,
    `rifaId` INTEGER NOT NULL,
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `favorito_rifaId_idx`(`rifaId`),
    PRIMARY KEY (`usuarioId`, `rifaId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `novedad` (
    `novedadId` INTEGER NOT NULL AUTO_INCREMENT,
    `autorId` INTEGER NOT NULL,
    `causaId` INTEGER NULL,
    `rifaId` INTEGER NULL,
    `tipo` ENUM('AVANCE', 'ENTREGA', 'AGRADECIMIENTO', 'ANUNCIO') NOT NULL DEFAULT 'AVANCE',
    `titulo` VARCHAR(140) NOT NULL,
    `contenido` TEXT NOT NULL,
    `imagen` MEDIUMTEXT NULL,
    `montoUsado` DECIMAL(12, 2) NULL,
    `publicada` BOOLEAN NOT NULL DEFAULT true,
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `novedad_publicada_creadoEn_idx`(`publicada`, `creadoEn`),
    PRIMARY KEY (`novedadId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `mensaje_apoyo` (
    `mensajeId` INTEGER NOT NULL AUTO_INCREMENT,
    `usuarioId` INTEGER NOT NULL,
    `causaId` INTEGER NOT NULL,
    `texto` VARCHAR(280) NOT NULL,
    `estado` ENUM('PENDIENTE', 'PUBLICADO', 'OCULTO') NOT NULL DEFAULT 'PENDIENTE',
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `mensaje_apoyo_causaId_estado_idx`(`causaId`, `estado`),
    PRIMARY KEY (`mensajeId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `consulta` (
    `consultaId` INTEGER NOT NULL AUTO_INCREMENT,
    `usuarioId` INTEGER NULL,
    `responsableId` INTEGER NULL,
    `nombre` VARCHAR(120) NOT NULL,
    `contacto` VARCHAR(120) NOT NULL,
    `motivo` VARCHAR(40) NOT NULL,
    `mensaje` TEXT NOT NULL,
    `notaInterna` TEXT NULL,
    `estado` ENUM('NUEVA', 'EN_PROCESO', 'RESUELTA') NOT NULL DEFAULT 'NUEVA',
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `atendidaEn` DATETIME(3) NULL,

    INDEX `consulta_estado_creadoEn_idx`(`estado`, `creadoEn`),
    PRIMARY KEY (`consultaId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ajuste` (
    `clave` VARCHAR(40) NOT NULL,
    `valor` MEDIUMTEXT NOT NULL,
    `actualizadoEn` DATETIME(3) NOT NULL,

    PRIMARY KEY (`clave`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `favorito` ADD CONSTRAINT `favorito_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario`(`usuarioId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `favorito` ADD CONSTRAINT `favorito_rifaId_fkey` FOREIGN KEY (`rifaId`) REFERENCES `rifa`(`rifaId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `novedad` ADD CONSTRAINT `novedad_autorId_fkey` FOREIGN KEY (`autorId`) REFERENCES `usuario`(`usuarioId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `novedad` ADD CONSTRAINT `novedad_causaId_fkey` FOREIGN KEY (`causaId`) REFERENCES `causa_solidaria`(`causaId`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `novedad` ADD CONSTRAINT `novedad_rifaId_fkey` FOREIGN KEY (`rifaId`) REFERENCES `rifa`(`rifaId`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `mensaje_apoyo` ADD CONSTRAINT `mensaje_apoyo_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario`(`usuarioId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `mensaje_apoyo` ADD CONSTRAINT `mensaje_apoyo_causaId_fkey` FOREIGN KEY (`causaId`) REFERENCES `causa_solidaria`(`causaId`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `consulta` ADD CONSTRAINT `consulta_usuarioId_fkey` FOREIGN KEY (`usuarioId`) REFERENCES `usuario`(`usuarioId`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `consulta` ADD CONSTRAINT `consulta_responsableId_fkey` FOREIGN KEY (`responsableId`) REFERENCES `usuario`(`usuarioId`) ON DELETE SET NULL ON UPDATE CASCADE;

