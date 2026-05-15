<?php
// api/register.php
require_once 'config.php';

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed."]);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);

// Pull fields from request — matches Signup.tsx exactly
$first_name = trim($data['first_name'] ?? '');
$last_name  = trim($data['last_name']  ?? '');
$email      = trim($data['email']      ?? '');
$username   = trim($data['username']   ?? '');
$password   =      $data['password']   ?? '';
$role       = trim($data['role']       ?? 'casual_user'); // 'casual_user' or 'business_owner'

// ── Validation ────────────────────────────────────────────────────────────────

if (!$first_name || !$last_name || !$email || !$username || !$password) {
    http_response_code(400);
    echo json_encode(["error" => "All fields are required."]);
    exit();
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid email address."]);
    exit();
}

if (strlen($password) < 6) {
    http_response_code(400);
    echo json_encode(["error" => "Password must be at least 6 characters."]);
    exit();
}

if (!preg_match('/^[a-zA-Z0-9_]+$/', $username)) {
    http_response_code(400);
    echo json_encode(["error" => "Username can only contain letters, numbers, and underscores."]);
    exit();
}

$allowed_roles = ['casual_user', 'business_owner'];
if (!in_array($role, $allowed_roles)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid role."]);
    exit();
}

// ── Duplicate checks ──────────────────────────────────────────────────────────

$stmt = $pdo->prepare("SELECT id FROM users WHERE email = ?");
$stmt->execute([$email]);
if ($stmt->fetch()) {
    http_response_code(409);
    echo json_encode(["error" => "This email is already registered."]);
    exit();
}

$stmt = $pdo->prepare("SELECT id FROM users WHERE username = ?");
$stmt->execute([$username]);
if ($stmt->fetch()) {
    http_response_code(409);
    echo json_encode(["error" => "This username is already taken."]);
    exit();
}

// ── Insert ────────────────────────────────────────────────────────────────────

$hashed = password_hash($password, PASSWORD_DEFAULT);

$stmt = $pdo->prepare("
    INSERT INTO users (first_name, last_name, email, username, password, role)
    VALUES (?, ?, ?, ?, ?, ?)
");
$stmt->execute([$first_name, $last_name, $email, $username, $hashed, $role]);

echo json_encode([
    "success" => true,
    "message" => "Account created successfully.",
    "user_id" => (int) $pdo->lastInsertId()
]);