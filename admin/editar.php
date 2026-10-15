<?php
require_once __DIR__ . '/../includes/funciones.php';
requerir_admin();

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT) ?: null;
$errores = [];

$vacia = [
    'localidad' => '', 'precio' => '', 'metroscuadrados' => '', 'aniodeconstruccion' => '',
    'direccion' => '', 'altura' => 0, 'tipodevivienda' => 'Piso', 'descripcion' => '',
    'estado' => 'Buen estado', 'banios' => 1, 'habitaciones' => 2, 'teniente' => 'propietario',
];

if ($id) {
    $consulta = db()->prepare('SELECT * FROM viviendas WHERE id = ?');
    $consulta->execute([$id]);
    $vivienda = $consulta->fetch();
    if (!$vivienda) {
        flash('Esa vivienda no existe.');
        header('Location: index.php');
        exit;
    }
} else {
    $vivienda = $vacia;
}

// ---------- Guardar ----------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verificar();
    $vivienda = array_merge($vivienda, array_map('trim', array_intersect_key($_POST, $vacia)));

    // Validación en el servidor (el formulario también valida, pero no es suficiente)
    if ($vivienda['localidad'] === '') $errores[] = 'La localidad es obligatoria.';
    if ($vivienda['direccion'] === '') $errores[] = 'La dirección es obligatoria.';
    if (filter_var($vivienda['precio'], FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]) === false) $errores[] = 'El precio debe ser un número entero positivo.';
    if (!is_numeric($vivienda['metroscuadrados']) || $vivienda['metroscuadrados'] <= 0) $errores[] = 'La superficie debe ser mayor que 0.';
    $anio = (int) $vivienda['aniodeconstruccion'];
    if ($anio < 1901 || $anio > (int) date('Y')) $errores[] = 'El año de construcción no es válido.';
    if (!in_array($vivienda['tipodevivienda'], TIPOS_VIVIENDA, true)) $errores[] = 'Tipo de vivienda no válido.';
    if (!in_array($vivienda['estado'], ESTADOS, true)) $errores[] = 'Estado no válido.';
    if (!in_array($vivienda['teniente'], TENIENTES, true)) $errores[] = 'Vendedor no válido.';

    // Comprueba las imágenes antes de tocar la base de datos
    $subidas = [];
    foreach ($_FILES['imagenes']['tmp_name'] ?? [] as $i => $tmp) {
        if ($_FILES['imagenes']['error'][$i] === UPLOAD_ERR_NO_FILE) continue;
        if ($_FILES['imagenes']['error'][$i] !== UPLOAD_ERR_OK || $_FILES['imagenes']['size'][$i] > UPLOAD_MAX_BYTES) {
            $errores[] = 'La imagen «' . $_FILES['imagenes']['name'][$i] . '» supera los 3 MB o no se pudo subir.';
            continue;
        }
        $mime = (new finfo(FILEINFO_MIME_TYPE))->file($tmp); // tipo real, no el que dice el navegador
        if (!isset(UPLOAD_TIPOS[$mime])) {
            $errores[] = 'La imagen «' . $_FILES['imagenes']['name'][$i] . '» debe ser JPG, PNG o WebP.';
            continue;
        }
        $subidas[] = [$tmp, UPLOAD_TIPOS[$mime]];
    }

    if (!$errores) {
        $datos = [
            ':localidad' => $vivienda['localidad'], ':precio' => (int) $vivienda['precio'],
            ':m2' => (float) $vivienda['metroscuadrados'], ':anio' => $anio,
            ':direccion' => $vivienda['direccion'], ':altura' => (int) $vivienda['altura'],
            ':tipo' => $vivienda['tipodevivienda'], ':descripcion' => $vivienda['descripcion'],
            ':estado' => $vivienda['estado'], ':banios' => (int) $vivienda['banios'],
            ':habitaciones' => (int) $vivienda['habitaciones'], ':teniente' => $vivienda['teniente'],
        ];
        $pdo = db();
        $pdo->beginTransaction();

        if ($id) {
            $pdo->prepare('UPDATE viviendas SET localidad = :localidad, precio = :precio, metroscuadrados = :m2,
                aniodeconstruccion = :anio, direccion = :direccion, altura = :altura, tipodevivienda = :tipo,
                descripcion = :descripcion, estado = :estado, banios = :banios, habitaciones = :habitaciones,
                teniente = :teniente WHERE id = :id')->execute($datos + [':id' => $id]);
        } else {
            $pdo->prepare('INSERT INTO viviendas (localidad, precio, metroscuadrados, aniodeconstruccion, direccion,
                altura, tipodevivienda, descripcion, estado, banios, habitaciones, teniente)
                VALUES (:localidad, :precio, :m2, :anio, :direccion, :altura, :tipo, :descripcion, :estado,
                :banios, :habitaciones, :teniente)')->execute($datos);
            $id = (int) $pdo->lastInsertId();
        }

        // Quita las imágenes marcadas
        foreach ($_POST['borrar_imagenes'] ?? [] as $idImagen) {
            $consulta = $pdo->prepare('SELECT imagen FROM imagenes WHERE id = ? AND id_vivienda = ?');
            $consulta->execute([(int) $idImagen, $id]);
            if ($ruta = $consulta->fetchColumn()) {
                if (str_starts_with($ruta, 'uploads/')) @unlink(__DIR__ . '/../' . $ruta);
                $pdo->prepare('DELETE FROM imagenes WHERE id = ?')->execute([(int) $idImagen]);
            }
        }

        // Guarda las nuevas con un nombre aleatorio (nunca el original del usuario)
        $consulta = $pdo->prepare('SELECT COALESCE(MAX(orden), 0) FROM imagenes WHERE id_vivienda = ?');
        $consulta->execute([$id]);
        $orden = (int) $consulta->fetchColumn();
        foreach ($subidas as [$tmp, $extension]) {
            $nombre = 'uploads/' . bin2hex(random_bytes(12)) . '.' . $extension;
            if (move_uploaded_file($tmp, __DIR__ . '/../' . $nombre)) {
                $pdo->prepare('INSERT INTO imagenes (id_vivienda, imagen, orden) VALUES (?, ?, ?)')
                    ->execute([$id, $nombre, ++$orden]);
            }
        }

        $pdo->commit();
        flash($_GET['id'] ?? false ? 'Cambios guardados.' : 'Vivienda publicada.');
        header('Location: index.php');
        exit;
    }
}

$imagenes = [];
if ($id) {
    $consulta = db()->prepare('SELECT id, imagen FROM imagenes WHERE id_vivienda = ? ORDER BY orden, id');
    $consulta->execute([$id]);
    $imagenes = $consulta->fetchAll();
}

$base = '../';
$titulo = ($id ? 'Editar' : 'Nueva') . ' vivienda · Camarón Viviendas';
require __DIR__ . '/../includes/cabecera.php';
?>
<main class="contenedor panel">
  <a class="enlace volver" href="index.php">← Volver al panel</a>
  <h1><?= $id ? 'Editar vivienda' : 'Nueva vivienda' ?></h1>

  <?php if ($errores): ?>
    <div class="aviso aviso-error"><ul><?php foreach ($errores as $err): ?><li><?= e($err) ?></li><?php endforeach; ?></ul></div>
  <?php endif; ?>

  <form class="panel-caja formulario" method="post" enctype="multipart/form-data">
    <?= csrf_campo() ?>
    <div class="campos">
      <label><span>Localidad</span><input name="localidad" required value="<?= e($vivienda['localidad']) ?>"></label>
      <label class="ancho-2"><span>Dirección</span><input name="direccion" required value="<?= e($vivienda['direccion']) ?>"></label>
      <label><span>Precio (€)</span><input type="number" name="precio" min="1" required value="<?= e((string) $vivienda['precio']) ?>"></label>
      <label><span>Superficie (m²)</span><input type="number" name="metroscuadrados" min="1" step="0.01" required value="<?= e((string) $vivienda['metroscuadrados']) ?>"></label>
      <label><span>Año de construcción</span><input type="number" name="aniodeconstruccion" min="1901" max="<?= date('Y') ?>" required value="<?= e((string) $vivienda['aniodeconstruccion']) ?>"></label>
      <label><span>Tipo</span><select name="tipodevivienda"><?php foreach (TIPOS_VIVIENDA as $t): ?><option <?= $vivienda['tipodevivienda'] === $t ? 'selected' : '' ?>><?= e($t) ?></option><?php endforeach; ?></select></label>
      <label><span>Estado</span><select name="estado"><?php foreach (ESTADOS as $s): ?><option <?= $vivienda['estado'] === $s ? 'selected' : '' ?>><?= e($s) ?></option><?php endforeach; ?></select></label>
      <label><span>Vende</span><select name="teniente"><?php foreach (TENIENTES as $t): ?><option value="<?= $t ?>" <?= $vivienda['teniente'] === $t ? 'selected' : '' ?>><?= $t === 'banco' ? 'Banco' : 'Particular' ?></option><?php endforeach; ?></select></label>
      <label><span>Habitaciones</span><input type="number" name="habitaciones" min="0" max="20" required value="<?= e((string) $vivienda['habitaciones']) ?>"></label>
      <label><span>Baños</span><input type="number" name="banios" min="0" max="10" required value="<?= e((string) $vivienda['banios']) ?>"></label>
      <label><span>Planta (0 = baja)</span><input type="number" name="altura" min="-2" max="60" required value="<?= e((string) $vivienda['altura']) ?>"></label>
      <label class="ancho-3"><span>Descripción</span><textarea name="descripcion" rows="5"><?= e($vivienda['descripcion']) ?></textarea></label>
    </div>

    <h2>Fotos</h2>
    <?php if ($imagenes): ?>
      <div class="fotos-actuales">
        <?php foreach ($imagenes as $img): ?>
          <label class="foto">
            <img src="../<?= e($img['imagen']) ?>" alt="">
            <span><input type="checkbox" name="borrar_imagenes[]" value="<?= (int) $img['id'] ?>"> Quitar</span>
          </label>
        <?php endforeach; ?>
      </div>
    <?php endif; ?>
    <label class="subida">
      <span>Añadir fotos (JPG, PNG o WebP · máx. 3 MB cada una)</span>
      <input type="file" name="imagenes[]" accept="image/jpeg,image/png,image/webp" multiple>
    </label>

    <div class="formulario-acciones">
      <a class="enlace" href="index.php">Cancelar</a>
      <button class="boton" type="submit"><?= $id ? 'Guardar cambios' : 'Publicar vivienda' ?></button>
    </div>
  </form>
</main>
<?php require __DIR__ . '/../includes/pie.php'; ?>
