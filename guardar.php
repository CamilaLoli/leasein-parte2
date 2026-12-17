<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['ok' => false, 'mensaje' => 'Método no permitido.']);
    exit;
}

$datos = json_decode(file_get_contents('php://input'), true) ?? $_POST;
$nombre = trim((string) ($datos['nombre'] ?? ''));
$email = trim((string) ($datos['email'] ?? ''));
$mensaje = trim((string) ($datos['mensaje'] ?? ''));

// Validación en el servidor
$errores = [];
if ($nombre === '' || mb_strlen($nombre) > 100) {
    $errores['nombre'] = 'Ingresa tu nombre (máximo 100 caracteres).';
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || mb_strlen($email) > 150) {
    $errores['email'] = 'Ingresa un email válido.';
}
if ($mensaje === '' || mb_strlen($mensaje) > 2000) {
    $errores['mensaje'] = 'Escribe tu mensaje (máximo 2000 caracteres).';
}
if ($errores) {
    http_response_code(422);
    echo json_encode(['ok' => false, 'errores' => $errores]);
    exit;
}

$config = require __DIR__ . '/config.php';

try {
    $pdo = new PDO(
        "mysql:host={$config['host']};dbname={$config['db']};charset=utf8mb4",
        $config['user'],
        $config['pass'],
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );

    $pdo->exec("SET time_zone = '-05:00'");

    $consulta = $pdo->prepare(
        'INSERT INTO contactos (nombre, email, mensaje, fecha_envio) VALUES (:nombre, :email, :mensaje, NOW())'
    );
    $consulta->execute(['nombre' => $nombre, 'email' => $email, 'mensaje' => $mensaje]);

    echo json_encode(['ok' => true, 'mensaje' => 'Gracias por contactarnos']);
} catch (PDOException $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo json_encode(['ok' => false, 'mensaje' => 'No pudimos guardar tu mensaje. Intenta más tarde.']);
}
