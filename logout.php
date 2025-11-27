<?php
// logout.php
session_start();

// Clear ALL session variables
$_SESSION = [];

// Destroy PHP session cookie
if (ini_get("session.use_cookies")) {
    $params = session_get_cookie_params();
    setcookie(
        session_name(),      // PHPSESSID name
        '',                  // empty value
        time() - 42000,      // expired in the past
        $params["path"],
        $params["domain"],
        $params["secure"],
        $params["httponly"]
    );
}

// Destroy session on server
session_destroy();

// Redirect to home page
header("Location: login.html");
exit;
