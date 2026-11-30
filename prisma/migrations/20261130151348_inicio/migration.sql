-- CreateTable
CREATE TABLE `Agente` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `cargo` VARCHAR(191) NOT NULL,
    `foto` VARCHAR(191) NOT NULL,
    `telefono` VARCHAR(191) NOT NULL,
    `whatsapp` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `bio` TEXT NOT NULL,

    UNIQUE INDEX `Agente_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Barrio` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `texto` TEXT NOT NULL,
    `lat` DOUBLE NOT NULL,
    `lng` DOUBLE NOT NULL,
    `zoom` DOUBLE NOT NULL,
    `precioM2Ref` INTEGER NOT NULL,
    `foto` VARCHAR(191) NOT NULL,
    `fotoCredito` VARCHAR(500) NOT NULL,
    `agenteId` INTEGER NOT NULL,

    UNIQUE INDEX `Barrio_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Vivienda` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(191) NOT NULL,
    `titulo` VARCHAR(191) NOT NULL,
    `barrioId` INTEGER NOT NULL,
    `agenteId` INTEGER NOT NULL,
    `tipo` ENUM('PISO', 'ATICO', 'DUPLEX', 'CASA', 'ESTUDIO') NOT NULL,
    `precio` INTEGER NOT NULL,
    `metros` INTEGER NOT NULL,
    `habitaciones` INTEGER NOT NULL,
    `banos` INTEGER NOT NULL,
    `planta` INTEGER NOT NULL,
    `ascensor` BOOLEAN NOT NULL,
    `terraza` BOOLEAN NOT NULL,
    `garaje` BOOLEAN NOT NULL,
    `estado` ENUM('A_REFORMAR', 'BUEN_ESTADO', 'REFORMADO', 'A_ESTRENAR') NOT NULL,
    `anio` INTEGER NOT NULL,
    `orientacion` VARCHAR(191) NOT NULL,
    `certificado` CHAR(1) NOT NULL,
    `descripcion` TEXT NOT NULL,
    `lat` DOUBLE NOT NULL,
    `lng` DOUBLE NOT NULL,
    `situacion` ENUM('DISPONIBLE', 'RESERVADA', 'VENDIDA') NOT NULL DEFAULT 'DISPONIBLE',
    `destacada` BOOLEAN NOT NULL DEFAULT false,
    `publicadaEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `vendidaEn` DATETIME(3) NULL,
    `creadaEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `actualizadaEn` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Vivienda_slug_key`(`slug`),
    INDEX `Vivienda_situacion_precio_idx`(`situacion`, `precio`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Foto` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `viviendaId` INTEGER NOT NULL,
    `ruta` VARCHAR(191) NOT NULL,
    `orden` INTEGER NOT NULL,
    `credito` VARCHAR(500) NOT NULL,
    `ilustrativa` BOOLEAN NOT NULL DEFAULT true,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Visita` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `viviendaId` INTEGER NOT NULL,
    `agenteId` INTEGER NOT NULL,
    `inicio` DATETIME(3) NOT NULL,
    `activa` BOOLEAN NULL DEFAULT true,
    `nombre` VARCHAR(191) NOT NULL,
    `telefono` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `mensaje` TEXT NULL,
    `estado` ENUM('NUEVA', 'CONFIRMADA', 'HECHA', 'CANCELADA') NOT NULL DEFAULT 'NUEVA',
    `creadaEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `actualizadaPor` VARCHAR(191) NULL,

    UNIQUE INDEX `Visita_agenteId_inicio_activa_key`(`agenteId`, `inicio`, `activa`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Vendedor` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `barrioId` INTEGER NOT NULL,
    `tasacion` JSON NOT NULL,
    `minimo` INTEGER NOT NULL,
    `maximo` INTEGER NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `telefono` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `franja` VARCHAR(191) NOT NULL,
    `estado` ENUM('NUEVO', 'CONTACTADO', 'TASACION_AGENDADA', 'CAPTADO', 'DESCARTADO') NOT NULL DEFAULT 'NUEVO',
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `actualizadoPor` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Usuario` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(191) NOT NULL,
    `nombre` VARCHAR(191) NOT NULL,
    `hash` VARCHAR(191) NOT NULL,
    `esDemo` BOOLEAN NOT NULL DEFAULT false,
    `agenteId` INTEGER NULL,

    UNIQUE INDEX `Usuario_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Euribor` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `periodo` DATE NOT NULL,
    `valor` DECIMAL(6, 3) NOT NULL,

    UNIQUE INDEX `Euribor_periodo_key`(`periodo`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Envio` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `ipHash` VARCHAR(64) NOT NULL,
    `tipo` VARCHAR(191) NOT NULL,
    `creadoEn` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Envio_ipHash_tipo_creadoEn_idx`(`ipHash`, `tipo`, `creadoEn`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Barrio` ADD CONSTRAINT `Barrio_agenteId_fkey` FOREIGN KEY (`agenteId`) REFERENCES `Agente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vivienda` ADD CONSTRAINT `Vivienda_barrioId_fkey` FOREIGN KEY (`barrioId`) REFERENCES `Barrio`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vivienda` ADD CONSTRAINT `Vivienda_agenteId_fkey` FOREIGN KEY (`agenteId`) REFERENCES `Agente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Foto` ADD CONSTRAINT `Foto_viviendaId_fkey` FOREIGN KEY (`viviendaId`) REFERENCES `Vivienda`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Visita` ADD CONSTRAINT `Visita_viviendaId_fkey` FOREIGN KEY (`viviendaId`) REFERENCES `Vivienda`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Visita` ADD CONSTRAINT `Visita_agenteId_fkey` FOREIGN KEY (`agenteId`) REFERENCES `Agente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vendedor` ADD CONSTRAINT `Vendedor_barrioId_fkey` FOREIGN KEY (`barrioId`) REFERENCES `Barrio`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Usuario` ADD CONSTRAINT `Usuario_agenteId_fkey` FOREIGN KEY (`agenteId`) REFERENCES `Agente`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
