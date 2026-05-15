<?php
// api/upload_avatar.php
// Receives a profile photo upload, saves it, updates users table
require_once 'config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed."]);
    exit();
}

$username = trim($_POST['username'] ?? '');
if (!$username) {
    http_response_code(400);
    echo json_encode(["error" => "username is required."]);
    exit();
}

if (empty($_FILES['avatar']['tmp_name'])) {
    http_response_code(400);
    echo json_encode(["error" => "No file uploaded."]);
    exit();
}

// Validate file type
$allowed = ['image/jpeg','image/png','image/gif','image/webp'];
$mime    = mime_content_type($_FILES['avatar']['tmp_name']);
if (!in_array($mime, $allowed)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid file type. Use JPG, PNG, GIF, or WEBP."]);
    exit();
}

// Save to uploads/avatars/
$uploadDir = __DIR__ . '/../uploads/avatars/';
if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);

$ext      = pathinfo($_FILES['avatar']['name'], PATHINFO_EXTENSION);
$fileName = 'avatar_' . preg_replace('/[^a-zA-Z0-9_]/', '', $username) . '_' . time() . '.' . $ext;
$filePath = $uploadDir . $fileName;
$webPath  = 'uploads/avatars/' . $fileName;

if (!move_uploaded_file($_FILES['avatar']['tmp_name'], $filePath)) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to save file."]);
    exit();
}

// Store path in users table (add avatar_path column if missing)
try {
    // Add column if it doesn't exist yet
    $pdo->exec("ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_path VARCHAR(255) DEFAULT NULL");

    $stmt = $pdo->prepare("UPDATE users SET avatar_path = ? WHERE username = ?");
    $stmt->execute([$webPath, $username]);

    echo json_encode([
        "success"     => true,
        "avatar_path" => $webPath,
        "avatar_url"  => "http://localhost/soxia/" . $webPath,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "DB error: " . $e->getMessage()]);
}