<?php

require "config.php";

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode([
        "success" => false,
        "error" => "Invalid JSON"
    ]);
    exit;
}

$username = trim($data["username"] ?? "");
$new_role = trim($data["role"] ?? "");

if (!$username || !$new_role) {
    echo json_encode([
        "success" => false,
        "error" => "Missing fields"
    ]);
    exit;
}

try {

    $stmt = $pdo->prepare("
        UPDATE users
        SET role = :role
        WHERE username = :username
    ");

    $stmt->execute([
        ":role" => $new_role,
        ":username" => $username
    ]);

    echo json_encode([
        "success" => true
    ]);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ]);
}