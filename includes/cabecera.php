<?php
// $titulo y $base (ruta hasta la raíz: '' o '../') deben definirse antes de incluir este archivo
$base = $base ?? '';
?>
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title><?= e($titulo ?? 'Camarón Viviendas') ?></title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="<?= $base ?>assets/css/estilos.css">
  <link rel="icon" href="<?= $base ?>assets/img/logo.svg">
</head>
<body>
  <header class="barra">
    <div class="contenedor barra-interior">
      <a class="marca" href="<?= $base ?>index.php">
        <img src="<?= $base ?>assets/img/logo.svg" alt="" width="34" height="34">
        <span>Camarón <em>Viviendas</em></span>
      </a>
      <nav>
        <a href="<?= $base ?>index.php">Comprar</a>
        <a href="<?= $base ?>admin/index.php"><?= admin_logueado() ? 'Panel' : 'Acceso agentes' ?></a>
      </nav>
    </div>
  </header>
