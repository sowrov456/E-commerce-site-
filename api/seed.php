<?php
// ============================================================
// Run this ONCE in your browser after importing database.sql:
//   http://localhost/rth/api/seed.php
// It (re)creates the 3 demo accounts with correctly hashed passwords
// and reports success. Safe to re-run; it just updates the password hashes.
// ============================================================
require __DIR__ . '/config.php';
header('Content-Type: text/plain; charset=utf-8');

$pdo = rth_db();

$accounts = [
    ['id' => 'u-admin',  'name' => 'Admin User',    'email' => 'admin@rth.bd',  'pass' => 'admin123',  'role' => 'admin'],
    ['id' => 'u-seller', 'name' => 'TechRefurb BD', 'email' => 'seller@rth.bd', 'pass' => 'seller123', 'role' => 'seller'],
    ['id' => 'u-buyer',  'name' => 'Demo Buyer',    'email' => 'buyer@rth.bd',  'pass' => 'buyer123',  'role' => 'buyer'],
];

$stmt = $pdo->prepare("INSERT INTO users (id, name, email, password, role, created_at)
    VALUES (:id, :name, :email, :password, :role, :created_at)
    ON DUPLICATE KEY UPDATE password = VALUES(password), name = VALUES(name), role = VALUES(role)");

foreach ($accounts as $a) {
    $stmt->execute([
        ':id' => $a['id'],
        ':name' => $a['name'],
        ':email' => $a['email'],
        ':password' => password_hash($a['pass'], PASSWORD_DEFAULT),
        ':role' => $a['role'],
        ':created_at' => round(microtime(true) * 1000),
    ]);
    echo "OK: {$a['email']} / {$a['pass']} ({$a['role']})\n";
}

echo "\nSeed complete. You can now log in with these accounts on login.html\n";
