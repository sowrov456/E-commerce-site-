<?php
require __DIR__ . '/config.php';
rth_headers();
$pdo = rth_db();
$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'];

try {
    if ($action === 'register' && $method === 'POST') {
        $b = rth_body();
        $name = trim($b['name'] ?? '');
        $email = trim(strtolower($b['email'] ?? ''));
        $password = $b['password'] ?? '';
        $role = in_array($b['role'] ?? 'buyer', ['buyer', 'seller']) ? $b['role'] : 'buyer';

        if (!$name || !$email || !$password) {
            http_response_code(400);
            echo json_encode(['error' => 'Name, email and password are required']);
            exit;
        }

        $chk = $pdo->prepare("SELECT id FROM users WHERE email = ?");
        $chk->execute([$email]);
        if ($chk->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'Email already registered']);
            exit;
        }

        $id = rth_uuid();
        $now = round(microtime(true) * 1000);
        $stmt = $pdo->prepare("INSERT INTO users (id, name, email, password, role, created_at) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->execute([$id, $name, $email, password_hash($password, PASSWORD_DEFAULT), $role, $now]);

        echo json_encode(['id' => $id, 'name' => $name, 'email' => $email, 'role' => $role]);
        exit;
    }

    if ($action === 'login' && $method === 'POST') {
        $b = rth_body();
        $email = trim(strtolower($b['email'] ?? ''));
        $password = $b['password'] ?? '';

        $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $u = $stmt->fetch();

        if (!$u || !password_verify($password, $u['password'])) {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid email or password']);
            exit;
        }

        echo json_encode(['id' => $u['id'], 'name' => $u['name'], 'email' => $u['email'], 'role' => $u['role']]);
        exit;
    }

    if ($action === 'users' && $method === 'GET') {
        $stmt = $pdo->query("SELECT id, name, email, role, created_at AS createdAt FROM users ORDER BY created_at DESC");
        echo json_encode($stmt->fetchAll());
        exit;
    }

    http_response_code(404);
    echo json_encode(['error' => 'Unknown action']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
