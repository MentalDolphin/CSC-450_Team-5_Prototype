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
    $PDO_AUTHPASS = trim(file_get_contents($rv_serverauth_passfile));
}

try {
    $auth_conn = new PDO($PDO_AUTHSERVER, $PDO_AUTHUSER, $PDO_AUTHPASS);
} catch (PDOException $exc) {
    $msg = 'There was a problem connecting to Database: ' . $exc->getMessage();

    // Log to the server log first (visible with `docker compose logs web`).
    error_log($msg);

    // Give the client something to go off of, for debuggability.
    header("HTTP/1.1 500 Internal Server Error");
    header("Content-Type: text/plain; charset=utf-8");
    echo $msg . "\n";
    exit;
}

?>
