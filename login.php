<?php
// login.php
header('Content-Type: application/json; charset=utf-8');
session_start();

require 'connection.php'; // expects $pdo (PDO) from your connection.php

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Invalid Request']);
    exit;
}

$email = trim($_POST['email'] ?? '');
$pass  = $_POST['password'] ?? '';

if (!$email || !$pass) {
    echo json_encode(['success' => false, 'message' => 'Email and password required']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT * FROM registration WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
        exit;
    }

    // Make sure your registration table stores password hashes in `password_hash`
    if (!isset($user['password_hash']) || !password_verify($pass, $user['password_hash'])) {
        echo json_encode(['success' => false, 'message' => 'Invalid email or password']);
        exit;
    }

    // Auth successful — set session
    session_regenerate_id(true);

    $_SESSION['user'] = [
      'id' => (int)$user['id'],
      'first_name' => $user['first_name'] ?? '',
      'email' => $user['email']
    ];
    $_SESSION['logged_in'] = true;
    
    
    // THIS LINE enables get-profile.php to find the user id
    $_SESSION['user_id'] = (int)$user['id'];

    echo json_encode(['success' => true, 'message' => 'Login successful!']);
    exit;
} catch (PDOException $e) {
    // In production, avoid exposing the raw DB message
    error_log("Login DB error: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Server error']);
    exit;
}
