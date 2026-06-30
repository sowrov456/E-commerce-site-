<?php
require __DIR__ . '/config.php';
rth_headers();
$pdo = rth_db();
$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

try {
    if ($method === 'GET') {
        $uid = $_GET['user_id'] ?? '';
        $stmt = $pdo->prepare("SELECT slug FROM wishlist_items WHERE user_id = ?");
        $stmt->execute([$uid]);
        echo json_encode(array_column($stmt->fetchAll(), 'slug'));
        exit;
    }

    if ($method === 'POST' && $action === 'toggle') {
        $b = rth_body();
        $uid = $b['user_id']; $slug = $b['slug'];
        $chk = $pdo->prepare("SELECT id FROM wishlist_items WHERE user_id = ? AND slug = ?");
        $chk->execute([$uid, $slug]);
        if ($chk->fetch()) {
            $pdo->prepare("DELETE FROM wishlist_items WHERE user_id = ? AND slug = ?")->execute([$uid, $slug]);
            echo json_encode(['added' => false]);
        } else {
            $pdo->prepare("INSERT INTO wishlist_items (user_id, slug) VALUES (?,?)")->execute([$uid, $slug]);
            echo json_encode(['added' => true]);
        }
        exit;
    }

    http_response_code(404);
    echo json_encode(['error' => 'Unknown action']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
