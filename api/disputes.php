<?php
require __DIR__ . '/config.php';
rth_headers();
$pdo = rth_db();
$method = $_SERVER['REQUEST_METHOD'];

function row_to_dispute($r) {
    return [
        'id' => $r['id'],
        'orderId' => $r['order_id'],
        'userId' => $r['user_id'],
        'reason' => $r['reason'],
        'details' => $r['details'],
        'status' => $r['status'],
        'createdAt' => (int)$r['created_at'],
    ];
}

try {
    if ($method === 'GET' && isset($_GET['user_id'])) {
        $stmt = $pdo->prepare("SELECT * FROM disputes WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$_GET['user_id']]);
        echo json_encode(array_map('row_to_dispute', $stmt->fetchAll()));
        exit;
    }

    if ($method === 'GET') {
        $stmt = $pdo->query("SELECT * FROM disputes ORDER BY created_at DESC");
        echo json_encode(array_map('row_to_dispute', $stmt->fetchAll()));
        exit;
    }

    if ($method === 'POST') {
        $b = rth_body();
        $id = 'D-' . round(microtime(true) * 1000);
        $now = round(microtime(true) * 1000);
        $stmt = $pdo->prepare("INSERT INTO disputes (id, order_id, user_id, reason, details, status, created_at)
            VALUES (?,?,?,?,?,?,?)");
        $stmt->execute([
            $id,
            $b['orderId'] ?? '',
            $b['userId'] ?? '',
            $b['reason'] ?? '',
            $b['details'] ?? '',
            'open',
            $now,
        ]);
        echo json_encode(['id' => $id, 'status' => 'open', 'createdAt' => $now]);
        exit;
    }

    if ($method === 'PUT') {
        $b = rth_body();
        $id = $b['id'] ?? '';
        if (!$id || !isset($b['status'])) {
            http_response_code(400);
            echo json_encode(['error' => 'id and status required']);
            exit;
        }
        $stmt = $pdo->prepare("UPDATE disputes SET status = ? WHERE id = ?");
        $stmt->execute([$b['status'], $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
