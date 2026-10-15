<?php
require_once __DIR__ . '/../includes/funciones.php';

$error = null;

// ---------- Inicio de sesión ----------
if (!admin_logueado() && $_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_verificar();
    $consulta = db()->prepare('SELECT id, usuario, contrasena FROM administradores WHERE usuario = ?');
    $consulta->execute([trim($_POST['usuario'] ?? '')]);
    $admin = $consulta->fetch();

    if ($admin && password_verify($_POST['contrasena'] ?? '', $admin['contrasena'])) {
        session_regenerate_id(true); // evita la fijación de sesión
        $_SESSION['admin_id'] = $admin['id'];
        $_SESSION['admin_usuario'] = $admin['usuario'];
        header('Location: index.php');
        exit;
    }
    $error = 'Usuario o contraseña incorrectos.';
}

$base = '../';

if (!admin_logueado()) {
    $titulo = 'Acceso agentes · Camarón Viviendas';
    require __DIR__ . '/../includes/cabecera.php';
    ?>
    <main class="contenedor login">
      <form class="panel-caja" method="post">
        <h1>Acceso agentes</h1>
        <p class="tenue">Gestiona el catálogo de viviendas.</p>
        <?php if ($error): ?><p class="aviso aviso-error"><?= e($error) ?></p><?php endif; ?>
        <?= csrf_campo() ?>
        <label><span>Usuario</span><input name="usuario" required autocomplete="username" autofocus></label>
        <label><span>Contraseña</span><input type="password" name="contrasena" required autocomplete="current-password"></label>
        <button class="boton boton-ancho" type="submit">Entrar</button>
        <p class="tenue pequeno">Demo: <code>admin</code> / <code>camaron2026</code></p>
      </form>
    </main>
    <?php
    require __DIR__ . '/../includes/pie.php';
    exit;
}

// ---------- Panel ----------
$viviendas = db()->query('
    SELECT v.id, v.direccion, v.localidad, v.tipodevivienda, v.precio, v.estado,
           (SELECT i.imagen FROM imagenes i WHERE i.id_vivienda = v.id ORDER BY i.orden, i.id LIMIT 1) AS portada,
           (SELECT COUNT(*) FROM imagenes i WHERE i.id_vivienda = v.id) AS total_imagenes
    FROM viviendas v
    ORDER BY v.id DESC
')->fetchAll();

$stats = db()->query('
    SELECT COUNT(*) AS total, COALESCE(AVG(precio), 0) AS medio, COUNT(DISTINCT localidad) AS localidades
    FROM viviendas
')->fetch();

$mensaje = flash();
$titulo = 'Panel · Camarón Viviendas';
require __DIR__ . '/../includes/cabecera.php';
?>
<main class="contenedor panel">
  <div class="panel-cabecera">
    <div>
      <h1>Panel de viviendas</h1>
      <p class="tenue">Hola, <?= e($_SESSION['admin_usuario']) ?> · <a class="enlace" href="salir.php">Cerrar sesión</a></p>
    </div>
    <a class="boton" href="editar.php">+ Nueva vivienda</a>
  </div>

  <?php if ($mensaje): ?><p class="aviso"><?= e($mensaje) ?></p><?php endif; ?>

  <div class="estadisticas">
    <div><strong><?= (int) $stats['total'] ?></strong><span>viviendas publicadas</span></div>
    <div><strong><?= precio((int) round($stats['medio'])) ?></strong><span>precio medio</span></div>
    <div><strong><?= (int) $stats['localidades'] ?></strong><span>localidades</span></div>
  </div>

  <div class="tabla-envoltorio">
    <table class="tabla">
      <thead>
        <tr><th></th><th>Vivienda</th><th>Tipo</th><th>Precio</th><th>Estado</th><th>Fotos</th><th></th></tr>
      </thead>
      <tbody>
        <?php foreach ($viviendas as $v): ?>
          <tr>
            <td><img class="miniatura" src="../<?= e(portada($v)) ?>" alt=""></td>
            <td><strong><?= e($v['direccion']) ?></strong><br><span class="tenue"><?= e($v['localidad']) ?></span></td>
            <td><?= e($v['tipodevivienda']) ?></td>
            <td><?= precio((int) $v['precio']) ?></td>
            <td><?= e($v['estado']) ?></td>
            <td><?= (int) $v['total_imagenes'] ?></td>
            <td class="acciones">
              <a class="enlace" href="../vivienda.php?id=<?= (int) $v['id'] ?>" target="_blank">Ver</a>
              <a class="enlace" href="editar.php?id=<?= (int) $v['id'] ?>">Editar</a>
              <form method="post" action="eliminar.php" onsubmit="return confirm('¿Eliminar esta vivienda y sus fotos?')">
                <?= csrf_campo() ?>
                <input type="hidden" name="id" value="<?= (int) $v['id'] ?>">
                <button class="enlace enlace-peligro" type="submit">Eliminar</button>
              </form>
            </td>
          </tr>
        <?php endforeach; ?>
      </tbody>
    </table>
  </div>
</main>
<?php require __DIR__ . '/../includes/pie.php'; ?>
