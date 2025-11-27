<?php
// get-profile.php
session_start();
header('Content-Type: application/json; charset=utf-8');

require 'connection.php'; // expects $pdo (PDO) from your connection.php

// Determine user id from session (support several session shapes)
$user_id = null;
if (!empty($_SESSION['user']['id'])) {
    $user_id = (int) $_SESSION['user']['id'];
} elseif (!empty($_SESSION['user_id'])) {
    $user_id = (int) $_SESSION['user_id'];
} elseif (!empty($_SESSION['id'])) {
    $user_id = (int) $_SESSION['id'];
}

if (!$user_id) {
    echo json_encode(['success' => false, 'message' => 'not_logged_in']);
    exit;
}

try {
    // Select fields present in your registration table. Adjust columns if needed.
    $stmt = $pdo->prepare("SELECT id, first_name, last_name, email, created_at FROM registration WHERE id = ? LIMIT 1");
    $stmt->execute([$user_id]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'user_not_found']);
        exit;
    }

    // Return safe fields
    echo json_encode([
        'success'    => true,
        'id'         => (int)$user['id'],
        'first_name' => $user['first_name'] ?? '',
        'last_name'  => $user['last_name'] ?? '',
        'email'      => $user['email'] ?? '',
        'created_at' => $user['created_at'] ?? null
    ]);
    exit;
} catch (PDOException $e) {
    error_log("GetProfile DB error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'db_error']);
    exit;
}
