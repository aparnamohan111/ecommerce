<?php
// ---------------------------------------------------------

// Handles user registration for your website/app.

// ---------------------------------------------------------

header('Content-Type: application/json');
require 'connection.php'; // Load database connection ($pdo)

// ---------------------------------------------------------
// 1. Allow only POST method 
// (Signup must NOT allow GET request through browser URL)
// ---------------------------------------------------------
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(["success" => false, "message" => "Invalid request"]);
    exit;
}

// ---------------------------------------------------------
// 2. Collect & sanitize form inputs
// ---------------------------------------------------------
$first = trim($_POST['first_name'] ?? '');
$last = trim($_POST['last_name'] ?? '');
$email = trim($_POST['email'] ?? '');
$pass = $_POST['password'] ?? '';
$confirm = $_POST['password_confirm'] ?? '';

// ---------------------------------------------------------
// 3. Basic validation checks
// ---------------------------------------------------------
if (!$first || !$email || strlen($pass) < 6) {
    echo json_encode(["success" => false, "message" => "Please fill all required fields"]);
    exit;
}

// Check if passwords match
if ($pass !== $confirm) {
    echo json_encode(["success" => false, "message" => "Passwords do not match"]);
    exit;
}

// ---------------------------------------------------------
// 4. Securely hash the password before saving to DB
// ---------------------------------------------------------
$hash = password_hash($pass, PASSWORD_DEFAULT);

// ---------------------------------------------------------
// 5. Insert user into database using prepared statements
// (prevents SQL injection)
// ---------------------------------------------------------
try {
    $stmt = $pdo->prepare(
        "INSERT INTO registration (first_name, last_name, email, password_hash) 
         VALUES (?, ?, ?, ?)"
    );
    $stmt->execute([$first, $last, $email, $hash]);

    // Successful registration response
    echo json_encode(["success" => true, "message" => "Registration successful!"]);

} catch (PDOException $e) {

    // -----------------------------------------------------
    // 6. Handle duplicate email error
    // MySQL error code 23000 = unique constraint violation
    // -----------------------------------------------------
    if ($e->getCode() == 23000) { 
        echo json_encode(["success" => false, "message" => "Email already registered"]);
    } 
    else {
        // Return generic DB error
        echo json_encode(["success" => false, "message" => "Error: " . $e->getMessage()]);
    }
}
?>
