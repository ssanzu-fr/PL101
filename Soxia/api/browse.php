<?php
// api/browse.php
require_once 'config.php';

$search = $_GET['q'] ?? '';

if ($search) {
    $stmt = $pdo->prepare("SELECT * FROM businesses 
        WHERE company_name LIKE ? OR tags LIKE ? OR address LIKE ?
        ORDER BY created_at DESC");
    $like = "%$search%";
    $stmt->execute([$like, $like, $like]);
} else {
    $stmt = $pdo->query("SELECT * FROM businesses ORDER BY created_at DESC");
}

$businesses = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode(["success" => true, "businesses" => $businesses]);