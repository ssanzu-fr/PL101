<?php
// api/login.php
require_once 'config.php';

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed."]);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);

// Pull fields — matches Login.tsx exactly (username, not email)
$username = trim($data['username'] ?? '');
$password =      $data['password'] ?? '';

// ── Validation ────────────────────────────────────────────────────────────────

if (!$username || !$password) {
    http_response_code(400);
    echo json_encode(["error" => "Username and password are required."]);
    exit();
}

// ── Lookup user ───────────────────────────────────────────────────────────────

$stmt = $pdo->prepare("SELECT * FROM users WHERE username = ?");
$stmt->execute([$username]);
$user = $stmt->fetch(PDO::FETCH_ASSOC);

// Same error for both wrong username and wrong password (security best practice)
if (!$user || !password_verify($password, $user['password'])) {
    http_response_code(401);
    echo json_encode(["error" => "Invalid username or password."]);
    exit();
}

// ── Session ───────────────────────────────────────────────────────────────────

session_start();
$_SESSION['user_id']  = $user['id'];
$_SESSION['username'] = $user['username'];
$_SESSION['role']     = $user['role'];

// ── Response — never send password back ───────────────────────────────────────

echo json_encode([
    "success" => true,
    "user" => [
        "id"         => (int) $user['id'],
        "first_name" => $user['first_name'],
        "last_name"  => $user['last_name'],
        "username"   => $user['username'],
        "email"      => $user['email'],
        "role"       => $user['role'],
    ]
]);