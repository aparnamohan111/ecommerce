<?php
// Database connection with PDO

$host = 'localhost';     
$db   = 'ecommerce';         
$user = 'root';          
$pass = ''; 
           

$dsn = "mysql:host=$host;dbname=$db;charset=utf8mb4";

try {
    // Create PDO object
    $pdo = new PDO($dsn, $user, $pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION
    ]);
} catch (PDOException $e) {
    // Stop execution if database is unreachable
    die(json_encode([
        "success" => false,
        "message" => "Database connection failed: " . $e->getMessage()
    ]));
}
?>
