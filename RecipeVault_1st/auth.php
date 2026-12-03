<?php

// This file can be used with include() or require().

$timeout = 60 * 120; // 2 hours

$fingerprint = hash_hmac(
    'sha256',
    $_SERVER['HTTP_USER_AGENT'] ?? '',
    hash('sha256', $_SERVER['REMOTE_ADDR'] ?? '', true)
);

if (session_status() !== PHP_SESSION_ACTIVE) {
    session_start();
    error_log("SESSION ID: " . session_id());
    error_log("SESSION DATA: " . print_r($_SESSION, true));
    error_log("USER AGENT: " . ($_SERVER['HTTP_USER_AGENT'] ?? 'missing'));
    error_log("REMOTE ADDR: " . ($_SERVER['REMOTE_ADDR'] ?? 'missing'));
}

if (
    (isset($_SESSION['last_active']) &&
        $_SESSION['last_active'] < (time() - $timeout))
    ||
    (isset($_SESSION['fingerprint']) &&
        !hash_equals($_SESSION['fingerprint'], $fingerprint))
    ||
    isset($_GET['logout'])
) {
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();

        setcookie(
            session_name(),
            '',
            [
                'expires' => time() - 3600,
                'path' => $params['path'],
                'domain' => $params['domain'],
                'secure' => $params['secure'],
                'httponly' => $params['httponly'],
                'samesite' => $params['samesite'] ?? 'Lax'
            ]
        );
    }

    session_destroy();

    if (isset($_GET['logout'])) {
        return;
    }

    session_start();
    error_log("SESSION ID: " . session_id());
    error_log("SESSION DATA: " . print_r($_SESSION, true));
    error_log("USER AGENT: " . ($_SERVER['HTTP_USER_AGENT'] ?? 'missing'));
    error_log("REMOTE ADDR: " . ($_SERVER['REMOTE_ADDR'] ?? 'missing'));
}

// Regenerate only when creating a new session,
// not on every API request.
if (!isset($_SESSION['last_active'])) {
    session_regenerate_id(true);
}

$_SESSION['last_active'] = time();
$_SESSION['fingerprint'] = $fingerprint;

?>
