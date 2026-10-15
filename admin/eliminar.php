<?php
require_once __DIR__ . '/../includes/funciones.php';
requerir_admin();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: index.php');
    exit;
}
csrf_verificar();

$id = filter_input(INPUT_POST, 'id', FILTER_VALIDATE_INT);

// Borra del disco las fotos subidas (las de ejemplo en assets/ se conservan)
$consulta = db()->prepare('SELECT imagen FROM imagenes WHERE id_vivienda = ?');
$consulta->execute([$id]);
foreach ($consulta->fetchAll(PDO::FETCH_COLUMN) as $imagen) {
    if (str_starts_with($imagen, 'uploads/')) {
        @unlink(__DIR__ . '/../' . $imagen);
    }
}

// Las filas de `imagenes` se borran solas por ON DELETE CASCADE
$consulta = db()->prepare('DELETE FROM viviendas WHERE id = ?');
$consulta->execute([$id]);

flash($consulta->rowCount() ? 'Vivienda eliminada.' : 'La vivienda ya no existía.');
header('Location: index.php');
