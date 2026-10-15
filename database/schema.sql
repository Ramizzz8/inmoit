-- ============================================================
-- Camarón Viviendas · Esquema y datos de ejemplo (MySQL / MariaDB)
-- Ejecutar como root:  mysql -u root -p < database/schema.sql
-- ============================================================

DROP DATABASE IF EXISTS camaron;
CREATE DATABASE camaron CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE camaron;

-- Usuario de la aplicación con permisos solo sobre esta base de datos
CREATE USER IF NOT EXISTS 'camaron'@'localhost' IDENTIFIED BY 'Camaron123$';
GRANT SELECT, INSERT, UPDATE, DELETE ON camaron.* TO 'camaron'@'localhost';
FLUSH PRIVILEGES;

CREATE TABLE viviendas (
    id                 INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    localidad          VARCHAR(100)  NOT NULL,
    precio             INT UNSIGNED  NOT NULL,
    metroscuadrados    DECIMAL(6,2)  NOT NULL,
    aniodeconstruccion YEAR,
    direccion          VARCHAR(255)  NOT NULL,
    altura             TINYINT       NOT NULL DEFAULT 0,
    tipodevivienda     ENUM('Piso', 'Ático', 'Apartamento', 'Chalet', 'Dúplex', 'Casa') NOT NULL,
    descripcion        TEXT,
    estado             ENUM('A reformar', 'Buen estado', 'Reformado', 'Excelente') NOT NULL,
    banios             TINYINT UNSIGNED NOT NULL,
    habitaciones       TINYINT UNSIGNED NOT NULL,
    teniente           ENUM('propietario', 'banco') NOT NULL DEFAULT 'propietario',
    creado_en          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_busqueda (localidad, precio)
);

CREATE TABLE imagenes (
    id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    id_vivienda INT UNSIGNED NOT NULL,
    imagen      VARCHAR(255) NOT NULL,
    orden       TINYINT UNSIGNED NOT NULL DEFAULT 0,
    CONSTRAINT fk_imagenes_viviendas
        FOREIGN KEY (id_vivienda) REFERENCES viviendas(id)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- Administradores del panel (contraseñas con password_hash de PHP)
CREATE TABLE administradores (
    id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario    VARCHAR(50)  NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL
);

-- Usuario de demostración: admin / camaron2026
INSERT INTO administradores (usuario, contrasena) VALUES
('admin', '$2y$10$UKK6h0GoIoi4o8zR1JM6j.IrSfAv6CO85oOQ3OkQMdq5y3Smf8S2a');

INSERT INTO viviendas
(localidad, precio, metroscuadrados, aniodeconstruccion, direccion, altura, tipodevivienda, descripcion, estado, banios, habitaciones, teniente)
VALUES
('Valencia', 185000, 85.50, 1998, 'Calle Colón 12', 3, 'Piso',
 'Piso luminoso en pleno centro, a dos minutos del metro y rodeado de comercios. Cocina independiente, salón con balcón a la calle y armarios empotrados en todas las habitaciones.',
 'Buen estado', 1, 3, 'propietario'),
('Valencia', 320000, 120.00, 2010, 'Avenida del Puerto 45', 6, 'Ático',
 'Ático con terraza de 40 m² y vistas al mar. Acabados modernos, cocina abierta equipada, aire acondicionado por conductos y plaza de garaje incluida.',
 'Excelente', 2, 4, 'propietario'),
('Alboraya', 210000, 95.00, 2005, 'Carrer del Miracle 7', 2, 'Piso',
 'Vivienda familiar en zona tranquila, cerca de colegios y de la huerta. Urbanización con piscina comunitaria y zona infantil.',
 'Buen estado', 2, 3, 'banco'),
('Torrent', 145000, 78.20, 1985, 'Calle San Vicente 33', 1, 'Piso',
 'Piso reformado recientemente con suelos de parqué y ventanas de aluminio con climalit. Ideal para parejas o primera vivienda.',
 'Reformado', 1, 2, 'propietario'),
('Gandía', 275000, 110.00, 2015, 'Paseo Marítimo 1', 4, 'Apartamento',
 'Apartamento en primera línea de playa con terraza acristalada. Edificio con conserje, piscina y acceso directo al paseo.',
 'Excelente', 2, 3, 'propietario'),
('Sagunto', 165000, 90.00, 1992, 'Calle Mayor 18', 3, 'Piso',
 'Vivienda amplia en el casco histórico, a los pies del castillo. Techos altos y mucha luz natural.',
 'Buen estado', 1, 3, 'banco'),
('Paterna', 350000, 160.00, 2008, 'Urbanización La Cañada 22', 0, 'Chalet',
 'Chalet independiente con jardín de 500 m², piscina privada y barbacoa. Garaje para dos coches y bodega.',
 'Excelente', 3, 4, 'propietario'),
('Burjassot', 130000, 70.00, 1978, 'Calle Cervantes 9', 4, 'Piso',
 'Piso económico bien comunicado con la universidad. Para reformar a tu gusto; ideal como inversión para alquiler.',
 'A reformar', 1, 2, 'propietario'),
('Xàtiva', 190000, 100.00, 2000, 'Avenida República Argentina 5', 2, 'Piso',
 'Piso espacioso con balcón corrido, calefacción y trastero. Zona con todos los servicios.',
 'Buen estado', 2, 3, 'propietario'),
('Cullera', 420000, 140.00, 2018, 'Urbanización Cap Blanc 14', 7, 'Ático',
 'Ático de lujo con vistas panorámicas al mar y a la montaña. Domótica, suelo radiante y solárium privado.',
 'Excelente', 2, 4, 'propietario');

INSERT INTO imagenes (id_vivienda, imagen, orden) VALUES
(1, 'assets/img/viviendas/vivienda1_img1.svg', 1), (1, 'assets/img/viviendas/vivienda1_img2.svg', 2), (1, 'assets/img/viviendas/vivienda1_img3.svg', 3),
(2, 'assets/img/viviendas/vivienda2_img1.svg', 1), (2, 'assets/img/viviendas/vivienda2_img2.svg', 2), (2, 'assets/img/viviendas/vivienda2_img3.svg', 3),
(3, 'assets/img/viviendas/vivienda3_img1.svg', 1), (3, 'assets/img/viviendas/vivienda3_img2.svg', 2), (3, 'assets/img/viviendas/vivienda3_img3.svg', 3),
(4, 'assets/img/viviendas/vivienda4_img1.svg', 1), (4, 'assets/img/viviendas/vivienda4_img2.svg', 2),
(5, 'assets/img/viviendas/vivienda5_img1.svg', 1), (5, 'assets/img/viviendas/vivienda5_img2.svg', 2), (5, 'assets/img/viviendas/vivienda5_img3.svg', 3),
(6, 'assets/img/viviendas/vivienda6_img1.svg', 1), (6, 'assets/img/viviendas/vivienda6_img2.svg', 2),
(7, 'assets/img/viviendas/vivienda7_img1.svg', 1), (7, 'assets/img/viviendas/vivienda7_img2.svg', 2), (7, 'assets/img/viviendas/vivienda7_img3.svg', 3),
(8, 'assets/img/viviendas/vivienda8_img1.svg', 1), (8, 'assets/img/viviendas/vivienda8_img2.svg', 2),
(9, 'assets/img/viviendas/vivienda9_img1.svg', 1), (9, 'assets/img/viviendas/vivienda9_img2.svg', 2), (9, 'assets/img/viviendas/vivienda9_img3.svg', 3),
(10, 'assets/img/viviendas/vivienda10_img1.svg', 1), (10, 'assets/img/viviendas/vivienda10_img2.svg', 2), (10, 'assets/img/viviendas/vivienda10_img3.svg', 3);
