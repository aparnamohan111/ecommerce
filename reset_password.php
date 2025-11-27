<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

header('Content-Type: application/json');
require 'connection.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid request']);
    exit;
}

$token = $_POST['token'] ?? '';
$password = $_POST['password'] ?? '';

if (!$token || !$password) {
    echo json_encode(['success' => false, 'message' => 'Token and password required']);
    exit;
}

if (strlen($password) < 6) {
    echo json_encode(['success' => false, 'message' => 'Password must be 6+ characters']);
    exit;
}

// Find token
$stmt = $pdo->prepare("
    SELECT pr.id AS reset_id, pr.user_id, pr.expires_at, pr.used
    FROM password_resets pr
    WHERE pr.token = ?
    LIMIT 1
");
$stmt->execute([$token]);
$row = $stmt->fetch();

if (!$row) {
    echo json_encode(['success' => false, 'message' => 'Invalid token']);
    exit;
}

if ((int)$row['used'] === 1) {
    echo json_encode(['success' => false, 'message' => 'Token already used']);
    exit;
}

// Check expiry
if (new DateTime() > new DateTime($row['expires_at'])) {
    echo json_encode(['success' => false, 'message' => 'Token expired']);
    exit;
}

// Hash password
$newHash = password_hash($password, PASSWORD_DEFAULT);

$pdo->beginTransaction();

try {
    // Update PASSWORD in registration table
    $update = $pdo->prepare("UPDATE registration SET password_hash = ? WHERE id = ?");
    $update->execute([$newHash, $row['user_id']]);

    // Mark token used
    $useToken = $pdo->prepare("UPDATE password_resets SET used = 1 WHERE id = ?");
    $useToken->execute([$row['reset_id']]);

    $pdo->commit();
    echo json_encode(['success' => true, 'message' => 'Password updated successfully']);

} catch (Exception $e) {
    $pdo->rollBack();
    echo json_encode(['success' => false, 'message' => 'Server error: ' . $e->getMessage()]);
}
