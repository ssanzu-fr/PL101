<?php
// api/business.php
require_once 'config.php';

$method = $_SERVER['REQUEST_METHOD'];

// ── POST — Deploy a new business ──────────────────────────────────────────────
if ($method === 'POST') {

    // Accept multipart/form-data (file upload) OR application/json
    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';

    if (str_contains($contentType, 'multipart/form-data')) {
        // File upload path
        $owner_username = trim($_POST['owner_username'] ?? '');
        $company_name   = trim($_POST['company_name']   ?? '');
        $contact_number = trim($_POST['contact_number'] ?? '');
        $email          = trim($_POST['email']          ?? '');
        $description    = trim($_POST['description']    ?? '');
        $address        = trim($_POST['address']        ?? '');
        $tags           = trim($_POST['tags']           ?? '');
        $contact_person = trim($_POST['contact_person'] ?? '');

        // Handle cover image file upload
        $cover_image = null;
        if (!empty($_FILES['cover_image']['tmp_name'])) {
            $uploadDir = __DIR__ . '/../uploads/';
            if (!is_dir($uploadDir)) mkdir($uploadDir, 0777, true);

            $ext      = pathinfo($_FILES['cover_image']['name'], PATHINFO_EXTENSION);
            $fileName = time() . '_' . uniqid() . '.' . $ext;
            $filePath = $uploadDir . $fileName;

            if (move_uploaded_file($_FILES['cover_image']['tmp_name'], $filePath)) {
                $cover_image = 'uploads/' . $fileName;
            }
        }
    } else {
        // JSON path
        $data = json_decode(file_get_contents("php://input"), true);

        $owner_username = trim($data['owner_username'] ?? '');
        $company_name   = trim($data['company_name']   ?? '');
        $contact_number = trim($data['contact_number'] ?? '');
        $email          = trim($data['email']          ?? '');
        $description    = trim($data['description']    ?? '');
        $address        = trim($data['address']        ?? '');
        $tags           = trim($data['tags']           ?? '');
        $contact_person = trim($data['contact_person'] ?? '');
        $cover_image    = null; // no file upload via JSON
    }

    if (!$company_name) {
        http_response_code(400);
        echo json_encode(["error" => "Company name is required."]);
        exit();
    }

    if (!$owner_username) {
        http_response_code(400);
        echo json_encode(["error" => "owner_username is required."]);
        exit();
    }

    $stmt = $pdo->prepare("
        INSERT INTO businesses
            (owner_username, company_name, contact_number, email, description, address, cover_image, tags, contact_person)
        VALUES
            (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $owner_username,
        $company_name,
        $contact_number,
        $email,
        $description,
        $address,
        $cover_image,
        $tags,
        $contact_person,
    ]);

    echo json_encode([
        "success"     => true,
        "message"     => "Business deployed!",
        "business_id" => (int) $pdo->lastInsertId(),
    ]);
    exit();
}

// ── GET — Fetch businesses (all, by search, or by owner) ─────────────────────
if ($method === 'GET') {
    $search   = trim($_GET['q']         ?? '');
    $owner    = trim($_GET['owner']     ?? '');
    $id       = (int)($_GET['id']       ?? 0);

    // Single business by id
    if ($id) {
        $stmt = $pdo->prepare("SELECT * FROM businesses WHERE id = ?");
        $stmt->execute([$id]);
        $biz = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$biz) {
            http_response_code(404);
            echo json_encode(["error" => "Not found."]);
            exit();
        }
        echo json_encode(["success" => true, "business" => $biz]);
        exit();
    }

    // My listings — filter by owner_username
    if ($owner) {
        $stmt = $pdo->prepare("SELECT * FROM businesses WHERE owner_username = ? ORDER BY created_at DESC");
        $stmt->execute([$owner]);
        echo json_encode(["success" => true, "businesses" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
        exit();
    }

    // Search or all
    if ($search) {
        $like = "%$search%";
        $stmt = $pdo->prepare("
            SELECT * FROM businesses
            WHERE company_name LIKE ? OR tags LIKE ? OR address LIKE ?
            ORDER BY created_at DESC
        ");
        $stmt->execute([$like, $like, $like]);
    } else {
        $stmt = $pdo->query("SELECT * FROM businesses ORDER BY created_at DESC");
    }

    echo json_encode(["success" => true, "businesses" => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    exit();
}

// ── PUT — Edit an existing business ──────────────────────────────────────────
if ($method === 'PUT') {
    $data = json_decode(file_get_contents("php://input"), true);

    $id             = (int)($data['id']             ?? 0);
    $owner_username = trim($data['owner_username']  ?? '');
    $company_name   = trim($data['company_name']    ?? '');
    $contact_number = trim($data['contact_number']  ?? '');
    $email          = trim($data['email']           ?? '');
    $description    = trim($data['description']     ?? '');
    $address        = trim($data['address']         ?? '');
    $tags           = trim($data['tags']            ?? '');
    $contact_person = trim($data['contact_person']  ?? '');
    // cover_image is optional — only updated when a new upload was done
    $cover_image    = isset($data['cover_image']) ? trim($data['cover_image']) : null;

    if (!$id || !$owner_username || !$company_name) {
        http_response_code(400);
        echo json_encode(["error" => "id, owner_username, and company_name are required."]);
        exit();
    }

    // Build UPDATE — only include cover_image in SET if it was provided
    if ($cover_image !== null) {
        $stmt = $pdo->prepare("
            UPDATE businesses SET
                company_name   = ?,
                contact_number = ?,
                email          = ?,
                description    = ?,
                address        = ?,
                tags           = ?,
                contact_person = ?,
                cover_image    = ?
            WHERE id = ? AND owner_username = ?
        ");
        $stmt->execute([
            $company_name, $contact_number, $email,
            $description, $address, $tags, $contact_person,
            $cover_image,
            $id, $owner_username
        ]);
    } else {
        $stmt = $pdo->prepare("
            UPDATE businesses SET
                company_name   = ?,
                contact_number = ?,
                email          = ?,
                description    = ?,
                address        = ?,
                tags           = ?,
                contact_person = ?
            WHERE id = ? AND owner_username = ?
        ");
        $stmt->execute([
            $company_name, $contact_number, $email,
            $description, $address, $tags, $contact_person,
            $id, $owner_username
        ]);
    }

    if ($stmt->rowCount() === 0) {
        http_response_code(403);
        echo json_encode(["error" => "Not found or you don't own this listing."]);
        exit();
    }

    echo json_encode(["success" => true, "message" => "Listing updated."]);
    exit();
}

// ── DELETE — Remove a business by id ─────────────────────────────────────────
if ($method === 'DELETE') {
    $data = json_decode(file_get_contents("php://input"), true);
    $id   = (int)($data['id'] ?? 0);
    $owner = trim($data['owner_username'] ?? '');

    if (!$id || !$owner) {
        http_response_code(400);
        echo json_encode(["error" => "id and owner_username are required."]);
        exit();
    }

    // Only delete if this owner actually owns it
    $stmt = $pdo->prepare("DELETE FROM businesses WHERE id = ? AND owner_username = ?");
    $stmt->execute([$id, $owner]);

    if ($stmt->rowCount() === 0) {
        http_response_code(403);
        echo json_encode(["error" => "Not found or not your listing."]);
        exit();
    }

    echo json_encode(["success" => true, "message" => "Listing deleted."]);
    exit();
}

http_response_code(405);
echo json_encode(["error" => "Method not allowed."]);