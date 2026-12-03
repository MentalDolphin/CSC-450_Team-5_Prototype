
<?php

$dbhost = getenv('RV_DB_HOST') ?: 'localhost';
$PDO_AUTHSERVER = "mysql:dbname=RecipeVault;host=$dbhost";
$PDO_AUTHUSER = 'serverauth';

$rv_serverauth_passfile = getenv('RV_SERVERAUTH_PASSFILE');
$PDO_AUTHPASS = null;

if (!$rv_serverauth_passfile) {
    // This is set by the code in the auth-table.sql setup file.
    // Not stated for security reasons
    $PDO_AUTHPASS = 'FILL_ME_PLEASE';
} else {
    // We are reading it from a secrets file
    if (!is_readable($rv_serverauth_passfile)) {
        error_log('Database password file is missing or unreadable.');
        die('Database configuration error.');
    }

    $PDO_AUTHPASS = trim(file_get_contents($rv_serverauth_passfile));
}

try {
    $auth_conn = new PDO(
        $PDO_AUTHSERVER,
        $PDO_AUTHUSER,
        $PDO_AUTHPASS,
        [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
} catch (PDOException $exc) {
    error_log('Database connection failed: ' . $exc->getMessage());
    die('Unable to connect to the database. Please try again later.');
}

?>

