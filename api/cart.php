<?php
require __DIR__ . '/config.php';
rth_headers();
$pdo = rth_db();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    if ($method === 'GET') {
        $uid = $_GET['user_id'] ?? '';
        $stmt = $pdo->prepare("SELECT slug, qty FROM cart_items WHERE user_id = ?");
        $stmt->execute([$uid]);
        echo json_encode($stmt->fetchAll());
        exit;
    }

    if ($method === 'POST' && $action === 'add') {
        $b = rth_body();
        $stmt = $pdo->prepare("INSERT INTO cart_items (user_id, slug, qty) VALUES (?,?,?)
            ON DUPLICATE KEY UPDATE qty = qty + VALUES(qty)");
        $stmt->execute([$b['user_id'], $b['slug'], (int)($b['qty'] ?? 1)]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($method === 'POST' && $action === 'update') {
        $b = rth_body();
        $qty = max(1, (int)($b['qty'] ?? 1));
        $stmt = $pdo->prepare("UPDATE cart_items SET qty = ? WHERE user_id = ? AND slug = ?");
        $stmt->execute([$qty, $b['user_id'], $b['slug']]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($method === 'POST' && $action === 'remove') {
        $b = rth_body();
        $stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = ? AND slug = ?");
        $stmt->execute([$b['user_id'], $b['slug']]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($method === 'POST' && $action === 'clear') {
        $b = rth_body();
        $stmt = $pdo->prepare("DELETE FROM cart_items WHERE user_id = ?");
        $stmt->execute([$b['user_id']]);
        echo json_encode(['ok' => true]);
        exit;
    }

    http_response_code(404);
    echo json_encode(['error' => 'Unknown action']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
