<?php
// Configuración de la base de datos. Se puede sobrescribir con variables de entorno.
define('DB_HOST', getenv('CAMARON_DB_HOST') ?: 'localhost');
define('DB_NAME', getenv('CAMARON_DB_NAME') ?: 'camaron');
define('DB_USER', getenv('CAMARON_DB_USER') ?: 'camaron');
define('DB_PASS', getenv('CAMARON_DB_PASS') ?: 'Camaron123$');

// Subida de imágenes desde el panel
define('UPLOAD_DIR', __DIR__ . '/../uploads/');
define('UPLOAD_MAX_BYTES', 3 * 1024 * 1024);
define('UPLOAD_TIPOS', ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp']);

// Valores permitidos (coinciden con los ENUM de la base de datos)
const TIPOS_VIVIENDA = ['Piso', 'Ático', 'Apartamento', 'Chalet', 'Dúplex', 'Casa'];
const ESTADOS = ['A reformar', 'Buen estado', 'Reformado', 'Excelente'];
const TENIENTES = ['propietario', 'banco'];
