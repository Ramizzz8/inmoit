<?php
require_once __DIR__ . '/includes/funciones.php';

// ---------- Filtros (por GET para poder compartir la búsqueda) ----------
$filtros = [
    'localidad'    => trim($_GET['localidad'] ?? ''),
    'tipo'         => trim($_GET['tipo'] ?? ''),
    'precio_min'   => filter_input(INPUT_GET, 'precio_min', FILTER_VALIDATE_INT, ['options' => ['min_range' => 0]]) ?: null,
    'precio_max'   => filter_input(INPUT_GET, 'precio_max', FILTER_VALIDATE_INT, ['options' => ['min_range' => 0]]) ?: null,
    'habitaciones' => filter_input(INPUT_GET, 'habitaciones', FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]) ?: null,
    'orden'        => $_GET['orden'] ?? 'recientes',
];

$condiciones = [];
$parametros = [];

if ($filtros['localidad'] !== '') {
    $condiciones[] = 'v.localidad = :localidad';
    $parametros[':localidad'] = $filtros['localidad'];
}
if (in_array($filtros['tipo'], TIPOS_VIVIENDA, true)) {
    $condiciones[] = 'v.tipodevivienda = :tipo';
    $parametros[':tipo'] = $filtros['tipo'];
}
if ($filtros['precio_min'] !== null) {
    $condiciones[] = 'v.precio >= :precio_min';
    $parametros[':precio_min'] = $filtros['precio_min'];
}
if ($filtros['precio_max'] !== null) {
    $condiciones[] = 'v.precio <= :precio_max';
    $parametros[':precio_max'] = $filtros['precio_max'];
}
if ($filtros['habitaciones'] !== null) {
    $condiciones[] = 'v.habitaciones >= :habitaciones';
    $parametros[':habitaciones'] = $filtros['habitaciones'];
}

// El orden se elige de una lista cerrada: nunca se concatena texto del usuario
$ordenes = [
    'recientes'   => 'v.creado_en DESC, v.id DESC',
    'precio_asc'  => 'v.precio ASC',
    'precio_desc' => 'v.precio DESC',
    'superficie'  => 'v.metroscuadrados DESC',
];
$orden = $ordenes[$filtros['orden']] ?? $ordenes['recientes'];

$sql = '
    SELECT v.*,
           (SELECT i.imagen FROM imagenes i WHERE i.id_vivienda = v.id ORDER BY i.orden, i.id LIMIT 1) AS portada
    FROM viviendas v'
    . ($condiciones ? ' WHERE ' . implode(' AND ', $condiciones) : '')
    . " ORDER BY $orden";

$consulta = db()->prepare($sql);
$consulta->execute($parametros);
$viviendas = $consulta->fetchAll();

$localidades = db()->query('SELECT DISTINCT localidad FROM viviendas ORDER BY localidad')->fetchAll(PDO::FETCH_COLUMN);
$hayFiltros = array_filter($filtros, fn($v, $k) => $k !== 'orden' && $v !== '' && $v !== null, ARRAY_FILTER_USE_BOTH);

$titulo = 'Camarón Viviendas · Pisos, áticos y chalets en Valencia';
require __DIR__ . '/includes/cabecera.php';
?>

<section class="hero">
  <div class="contenedor">
    <p class="antetitulo">Comunidad Valenciana</p>
    <h1>Encuentra la casa que <span>te mereces</span></h1>
    <p class="hero-texto">Pisos, áticos, apartamentos en la playa y chalets con jardín, de propietarios y bancos.</p>

    <form class="buscador" method="get" action="index.php">
      <label>
        <span>Localidad</span>
        <select name="localidad">
          <option value="">Todas</option>
          <?php foreach ($localidades as $l): ?>
            <option value="<?= e($l) ?>" <?= $filtros['localidad'] === $l ? 'selected' : '' ?>><?= e($l) ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>
        <span>Tipo</span>
        <select name="tipo">
          <option value="">Cualquiera</option>
          <?php foreach (TIPOS_VIVIENDA as $t): ?>
            <option <?= $filtros['tipo'] === $t ? 'selected' : '' ?>><?= e($t) ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>
        <span>Precio mín.</span>
        <input type="number" name="precio_min" min="0" step="5000" placeholder="0 €" value="<?= e((string) $filtros['precio_min']) ?>">
      </label>
      <label>
        <span>Precio máx.</span>
        <input type="number" name="precio_max" min="0" step="5000" placeholder="Sin límite" value="<?= e((string) $filtros['precio_max']) ?>">
      </label>
      <label>
        <span>Habitaciones</span>
        <select name="habitaciones">
          <option value="">Indiferente</option>
          <?php foreach ([1, 2, 3, 4] as $h): ?>
            <option value="<?= $h ?>" <?= $filtros['habitaciones'] === $h ? 'selected' : '' ?>><?= $h ?>+</option>
          <?php endforeach; ?>
        </select>
      </label>
      <button type="submit" class="boton">Buscar</button>
    </form>
  </div>
</section>

<main class="contenedor">
  <div class="resultados-cabecera">
    <h2><?= count($viviendas) ?> <?= count($viviendas) === 1 ? 'vivienda' : 'viviendas' ?>
      <?= $filtros['localidad'] !== '' ? 'en ' . e($filtros['localidad']) : 'disponibles' ?></h2>
    <div class="resultados-acciones">
      <?php if ($hayFiltros): ?><a class="enlace" href="index.php">Quitar filtros</a><?php endif; ?>
      <form method="get">
        <?php foreach ($filtros as $clave => $valor): if ($clave !== 'orden' && $valor !== '' && $valor !== null): ?>
          <input type="hidden" name="<?= e($clave) ?>" value="<?= e((string) $valor) ?>">
        <?php endif; endforeach; ?>
        <select name="orden" onchange="this.form.submit()" aria-label="Ordenar">
          <option value="recientes" <?= $filtros['orden'] === 'recientes' ? 'selected' : '' ?>>Más recientes</option>
          <option value="precio_asc" <?= $filtros['orden'] === 'precio_asc' ? 'selected' : '' ?>>Precio: menor a mayor</option>
          <option value="precio_desc" <?= $filtros['orden'] === 'precio_desc' ? 'selected' : '' ?>>Precio: mayor a menor</option>
          <option value="superficie" <?= $filtros['orden'] === 'superficie' ? 'selected' : '' ?>>Más superficie</option>
        </select>
      </form>
    </div>
  </div>

  <?php if (!$viviendas): ?>
    <div class="vacio">
      <p>No hay viviendas con esos filtros.</p>
      <a class="boton" href="index.php">Ver todas</a>
    </div>
  <?php endif; ?>

  <section class="rejilla">
    <?php foreach ($viviendas as $v): ?>
      <a class="tarjeta" href="vivienda.php?id=<?= (int) $v['id'] ?>">
        <div class="tarjeta-imagen">
          <img src="<?= e(portada($v)) ?>" alt="<?= e($v['tipodevivienda'] . ' en ' . $v['localidad']) ?>" loading="lazy">
          <span class="etiqueta"><?= e($v['tipodevivienda']) ?></span>
          <?php if ($v['teniente'] === 'banco'): ?><span class="etiqueta etiqueta-banco">Banco</span><?php endif; ?>
        </div>
        <div class="tarjeta-cuerpo">
          <p class="tarjeta-precio"><?= precio((int) $v['precio']) ?></p>
          <h3><?= e($v['direccion']) ?></h3>
          <p class="tenue"><?= e($v['localidad']) ?> · <?= e($v['estado']) ?></p>
          <ul class="datos">
            <li><strong><?= (int) $v['habitaciones'] ?></strong> hab.</li>
            <li><strong><?= (int) $v['banios'] ?></strong> baños</li>
            <li><strong><?= (float) $v['metroscuadrados'] + 0 ?></strong> m²</li>
          </ul>
        </div>
      </a>
    <?php endforeach; ?>
  </section>
</main>

<?php require __DIR__ . '/includes/pie.php'; ?>
