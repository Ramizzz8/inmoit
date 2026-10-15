<?php
require_once __DIR__ . '/includes/funciones.php';

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
$consulta = db()->prepare('SELECT * FROM viviendas WHERE id = ?');
$consulta->execute([$id]);
$v = $consulta->fetch();

if (!$v) {
    http_response_code(404);
    $titulo = 'Vivienda no encontrada';
    require __DIR__ . '/includes/cabecera.php';
    echo '<main class="contenedor vacio"><p>Esta vivienda no existe o ya se ha vendido.</p><a class="boton" href="index.php">Volver al listado</a></main>';
    require __DIR__ . '/includes/pie.php';
    exit;
}

$consulta = db()->prepare('SELECT imagen FROM imagenes WHERE id_vivienda = ? ORDER BY orden, id');
$consulta->execute([$id]);
$imagenes = $consulta->fetchAll(PDO::FETCH_COLUMN) ?: ['assets/img/sin-imagen.svg'];

$precioM2 = (int) round($v['precio'] / $v['metroscuadrados']);
$planta = (int) $v['altura'] === 0 ? 'Planta baja' : 'Planta ' . (int) $v['altura'];

$titulo = $v['tipodevivienda'] . ' en ' . $v['localidad'] . ' · Camarón Viviendas';
require __DIR__ . '/includes/cabecera.php';
?>

<main class="contenedor ficha">
  <a class="enlace volver" href="javascript:history.back()">← Volver a los resultados</a>

  <div class="ficha-rejilla">
    <section class="galeria">
      <img id="foto-principal" src="<?= e($imagenes[0]) ?>" alt="<?= e($v['tipodevivienda'] . ' en ' . $v['localidad']) ?>">
      <?php if (count($imagenes) > 1): ?>
        <div class="miniaturas">
          <?php foreach ($imagenes as $i => $img): ?>
            <button type="button" class="<?= $i === 0 ? 'activa' : '' ?>" data-src="<?= e($img) ?>" aria-label="Ver imagen <?= $i + 1 ?>">
              <img src="<?= e($img) ?>" alt="">
            </button>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </section>

    <aside class="ficha-resumen">
      <span class="etiqueta etiqueta-estatica"><?= e($v['tipodevivienda']) ?></span>
      <h1><?= e($v['direccion']) ?></h1>
      <p class="tenue"><?= e($v['localidad']) ?> · <?= e($planta) ?></p>
      <p class="ficha-precio"><?= precio((int) $v['precio']) ?></p>
      <p class="tenue"><?= number_format($precioM2, 0, ',', '.') ?> €/m²</p>

      <ul class="datos datos-grandes">
        <li><strong><?= (int) $v['habitaciones'] ?></strong> habitaciones</li>
        <li><strong><?= (int) $v['banios'] ?></strong> baños</li>
        <li><strong><?= (float) $v['metroscuadrados'] + 0 ?></strong> m²</li>
      </ul>

      <a class="boton boton-ancho" href="mailto:info@camaronviviendas.es?subject=<?= rawurlencode('Visita: ' . $v['direccion'] . ', ' . $v['localidad']) ?>">Solicitar visita</a>
    </aside>
  </div>

  <section class="ficha-detalle">
    <h2>Descripción</h2>
    <p><?= nl2br(e($v['descripcion'])) ?></p>

    <h2>Características</h2>
    <dl class="caracteristicas">
      <div><dt>Tipo</dt><dd><?= e($v['tipodevivienda']) ?></dd></div>
      <div><dt>Estado</dt><dd><?= e($v['estado']) ?></dd></div>
      <div><dt>Año de construcción</dt><dd><?= e((string) $v['aniodeconstruccion']) ?></dd></div>
      <div><dt>Altura</dt><dd><?= e($planta) ?></dd></div>
      <div><dt>Superficie</dt><dd><?= (float) $v['metroscuadrados'] + 0 ?> m²</dd></div>
      <div><dt>Vende</dt><dd><?= $v['teniente'] === 'banco' ? 'Entidad bancaria' : 'Particular' ?></dd></div>
    </dl>
  </section>
</main>

<script>
  // Galería: al pulsar una miniatura cambia la imagen principal
  const principal = document.querySelector('#foto-principal');
  document.querySelectorAll('.miniaturas button').forEach((boton) => {
    boton.addEventListener('click', () => {
      principal.src = boton.dataset.src;
      document.querySelector('.miniaturas .activa')?.classList.remove('activa');
      boton.classList.add('activa');
    });
  });
</script>

<?php require __DIR__ . '/includes/pie.php'; ?>
