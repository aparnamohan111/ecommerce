<?php
// forgot_request.php
header('Content-Type: application/json; charset=utf-8');
require 'connection.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success'=>false, 'message'=>'Method not allowed']);
    exit;
}

$email = trim($_POST['email'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['success'=>false, 'message'=>'Invalid email']);
    exit;
}

// find user in registration table
$stmt = $pdo->prepare('SELECT id FROM registration WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user) {
    // Avoid revealing if email exists — respond with generic message
    echo json_encode(['success'=>true, 'message'=>'If that email exists, a reset link was sent.']);
    exit;
}

$user_id = $user['id'];

// create token and expiry
$token = bin2hex(random_bytes(32)); // 64 chars
$expires = (new DateTime('+1 hour'))->format('Y-m-d H:i:s');

// store token
$ins = $pdo->prepare('INSERT INTO password_resets (user_id, token, expires_at) VALUES (?, ?, ?)');
$ins->execute([$user_id, $token, $expires]);

// Build reset URL (change host/path to match your server)

$resetUrl = 'http://' . $_SERVER['HTTP_HOST'] . '/ecommerce/change-password.html?token=' . urlencode($token);

// DEVELOPMENT: return reset url in json so you can click it during testing.
// PRODUCTION: send email (PHPMailer) and DO NOT return the URL.
echo json_encode([
    'success' => true,
    'message' => 'Reset link generated.<br>
        <a href="'.$resetUrl.'" target="_blank" 
          >
           Click here
        </a>'
]);

