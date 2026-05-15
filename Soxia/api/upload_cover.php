<?php
// api/upload_cover.php
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed."]);
    exit();
}

if (empty($_FILES['cover_image']['tmp_name'])) {
    http_response_code(400);
    echo json_encode(["error" => "No file uploaded."]);
    exit();
}

$allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
$mime    = mime_content_type($_FILES['cover_image']['tmp_name']);
if (!in_array($mime, $allowed)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid file type."]);
    exit();
}

$uploadDir = __DIR__ . '/../uploads/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);

$ext      = pathinfo($_FILES['cover_image']['name'], PATHINFO_EXTENSION);
$fileName = time() . '_' . uniqid() . '.' . $ext;
$filePath = $uploadDir . $fileName;
$webPath  = 'uploads/' . $fileName;

if (!move_uploaded_file($_FILES['cover_image']['tmp_name'], $filePath)) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to save file."]);
    exit();
}

echo json_encode([
    "success"    => true,
    "cover_path" => $webPath,
    "cover_url"  => "http://localhost/soxia/" . $webPath,
]);