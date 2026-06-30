<?php
require __DIR__ . '/config.php';
rth_headers();
$pdo = rth_db();
$method = $_SERVER['REQUEST_METHOD'];

function row_to_product($r) {
    return [
        'slug' => $r['slug'],
        'title' => $r['title'],
        'brand' => $r['brand'],
        'model' => $r['model'],
        'category' => $r['category'],
        'price' => (int)$r['price'],
        'originalPrice' => (int)$r['original_price'],
        'image' => $r['image'],
        'images' => json_decode($r['images'] ?: '[]'),
        'grade' => $r['grade'],
        'batteryHealth' => (int)$r['battery_health'],
        'screenCondition' => (int)$r['screen_condition'],
        'bodyCondition' => (int)$r['body_condition'],
        'hardwareScore' => (int)$r['hardware_score'],
        'ageMonths' => (int)$r['age_months'],
        'repairHistory' => $r['repair_history'],
        'sellerName' => $r['seller_name'],
        'sellerId' => $r['seller_id'],
        'rating' => (float)$r['rating'],
        'reviewCount' => (int)$r['review_count'],
        'verified' => (bool)$r['verified'],
        'stock' => (int)$r['stock'],
        'description' => $r['description'],
        'status' => $r['status'],
    ];
}

try {
    if ($method === 'GET' && isset($_GET['slug'])) {
        $stmt = $pdo->prepare("SELECT * FROM products WHERE slug = ?");
        $stmt->execute([$_GET['slug']]);
        $r = $stmt->fetch();
        echo json_encode($r ? row_to_product($r) : null);
        exit;
    }

    if ($method === 'GET' && isset($_GET['seller_id'])) {
        $stmt = $pdo->prepare("SELECT * FROM products WHERE seller_id = ? ORDER BY created_at DESC");
        $stmt->execute([$_GET['seller_id']]);
        echo json_encode(array_map('row_to_product', $stmt->fetchAll()));
        exit;
    }

    if ($method === 'GET') {
        $stmt = $pdo->query("SELECT * FROM products WHERE status = 'live' ORDER BY created_at DESC");
        echo json_encode(array_map('row_to_product', $stmt->fetchAll()));
        exit;
    }

    if ($method === 'POST') {
        $b = rth_body();
        $slug = preg_replace('/[^a-z0-9]+/', '-', strtolower(trim($b['title'] ?? 'product'))) . '-' . substr(rth_uuid(), 0, 6);
        $now = round(microtime(true) * 1000);

        $stmt = $pdo->prepare("INSERT INTO products
            (slug, title, brand, model, category, price, original_price, image, images, grade,
             battery_health, screen_condition, body_condition, hardware_score, age_months,
             repair_history, seller_name, seller_id, rating, review_count, verified, stock,
             description, status, created_at)
            VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");

        $stmt->execute([
            $slug,
            $b['title'] ?? '',
            $b['brand'] ?? '',
            $b['model'] ?? '',
            $b['category'] ?? '',
            (int)($b['price'] ?? 0),
            (int)($b['originalPrice'] ?? $b['price'] ?? 0),
            $b['image'] ?? '',
            json_encode($b['images'] ?? []),
            $b['grade'] ?? 'B',
            (int)($b['batteryHealth'] ?? 0),
            (int)($b['screenCondition'] ?? 0),
            (int)($b['bodyCondition'] ?? 0),
            (int)($b['hardwareScore'] ?? 0),
            (int)($b['ageMonths'] ?? 0),
            $b['repairHistory'] ?? 'None',
            $b['sellerName'] ?? '',
            $b['sellerId'] ?? null,
            0, 0, 0,
            (int)($b['stock'] ?? 1),
            $b['description'] ?? '',
            'pending',
            $now,
        ]);

        echo json_encode(['slug' => $slug, 'status' => 'pending']);
        exit;
    }

    if ($method === 'PUT') {
        $b = rth_body();
        $slug = $b['slug'] ?? '';
        if (!$slug) { http_response_code(400); echo json_encode(['error' => 'slug required']); exit; }
        $fields = [];
        $vals = [];
        foreach (['status' => 'status'] as $k => $col) {
            if (isset($b[$k])) { $fields[] = "$col = ?"; $vals[] = $b[$k]; }
        }
        if (!$fields) { echo json_encode(['ok' => true]); exit; }
        $vals[] = $slug;
        $pdo->prepare("UPDATE products SET " . implode(',', $fields) . " WHERE slug = ?")->execute($vals);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($method === 'DELETE') {
        $slug = $_GET['slug'] ?? '';
        $pdo->prepare("DELETE FROM products WHERE slug = ?")->execute([$slug]);
        echo json_encode(['ok' => true]);
        exit;
    }

    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
