<?php
require __DIR__ . '/config.php';
rth_headers();
$pdo = rth_db();
$method = $_SERVER['REQUEST_METHOD'];

function row_to_order($r) {
    return [
        'id' => $r['id'],
        'userId' => $r['user_id'],
        'items' => json_decode($r['items_json'], true),
        'shipping' => json_decode($r['shipping_json'], true),
        'total' => (int)$r['total'],
        'escrowStatus' => $r['escrow_status'],
        'createdAt' => (int)$r['created_at'],
        'testingEndsAt' => (int)$r['testing_ends_at'],
    ];
}

try {
    if ($method === 'GET' && isset($_GET['id'])) {
        $stmt = $pdo->prepare("SELECT * FROM orders WHERE id = ?");
        $stmt->execute([$_GET['id']]);
        $r = $stmt->fetch();
        echo json_encode($r ? row_to_order($r) : null);
        exit;
    }

    if ($method === 'GET' && isset($_GET['user_id'])) {
        $stmt = $pdo->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC");
        $stmt->execute([$_GET['user_id']]);
        echo json_encode(array_map('row_to_order', $stmt->fetchAll()));
        exit;
    }

    if ($method === 'GET') {
        $stmt = $pdo->query("SELECT * FROM orders ORDER BY created_at DESC");
        echo json_encode(array_map('row_to_order', $stmt->fetchAll()));
        exit;
    }

    if ($method === 'POST') {
        $b = rth_body();
        $id = $b['id'] ?? ('ORD-' . round(microtime(true) * 1000));
        $now = round(microtime(true) * 1000);
        $testingEnds = $now + 7 * 86400000;

        $stmt = $pdo->prepare("INSERT INTO orders
            (id, user_id, items_json, shipping_json, total, escrow_status, created_at, testing_ends_at)
            VALUES (?,?,?,?,?,?,?,?)");
        $stmt->execute([
            $id,
            $b['userId'],
            json_encode($b['items'] ?? []),
            json_encode($b['shipping'] ?? []),
            (int)($b['total'] ?? 0),
            'paid',
            $now,
            $testingEnds,
        ]);

        echo json_encode(['id' => $id, 'createdAt' => $now, 'testingEndsAt' => $testingEnds]);
        exit;
    }

    if ($method === 'PUT') {
        $b = rth_body();
        $id = $b['id'] ?? '';
        if (!$id || !isset($b['escrowStatus'])) {
            http_response_code(400);
            echo json_encode(['error' => 'id and escrowStatus required']);
            exit;
        }
        $stmt = $pdo->prepare("UPDATE orders SET escrow_status = ? WHERE id = ?");
        $stmt->execute([$b['escrowStatus'], $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
