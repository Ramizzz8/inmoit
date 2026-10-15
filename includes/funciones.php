<?php
require_once __DIR__ . '/config.php';

session_start();

/** Conexión PDO única, con excepciones y consultas preparadas reales. */
function db(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4',
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
    }
    return $pdo;
}

/** Escapa texto para imprimirlo en HTML. */
function e(?string $texto): string
{
    return htmlspecialchars($texto ?? '', ENT_QUOTES, 'UTF-8');
}

function precio(int $euros): string
{
    return number_format($euros, 0, ',', '.') . ' €';
}

/** Primera imagen de una vivienda o un marcador si no tiene. */
function portada(array $vivienda): string
{
    return $vivienda['portada'] ?? 'assets/img/sin-imagen.svg';
}

// ---------- Protección CSRF para los formularios del panel ----------

function csrf_token(): string
{
    if (empty($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function csrf_campo(): string
{
    return '<input type="hidden" name="csrf" value="' . csrf_token() . '">';
}

function csrf_verificar(): void
{
    if (!hash_equals($_SESSION['csrf'] ?? '', $_POST['csrf'] ?? '')) {
        http_response_code(400);
        exit('Token de seguridad no válido. Vuelve atrás y recarga la página.');
    }
}

// ---------- Sesión de administrador ----------

function admin_logueado(): bool
{
    return isset($_SESSION['admin_id']);
}

function requerir_admin(): void
{
    if (!admin_logueado()) {
        header('Location: index.php');
        exit;
    }
}

/** Mensaje de un solo uso para mostrar tras una redirección. */
function flash(?string $mensaje = null): ?string
{
    if ($mensaje !== null) {
        $_SESSION['flash'] = $mensaje;
        return null;
    }
    $m = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return $m;
}
