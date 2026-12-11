<?php

$dbhost = getenv('RV_DB_HOST') ?: 'localhost';
$PDO_RECIPESERVER = "mysql:dbname=RecipeVault;host=$dbhost";
$PDO_RECIPEUSER = 'serverrecipe';

$rv_serverrecipe_passfile = getenv('RV_SERVERRECIPE_PASSFILE');
$PDO_RECIPEPASS = null;
if (!$rv_serverrecipe_passfile) {
    // This is set by the code in the recipe-tables.sql setup file.
    // Not stated for security reasons
    $PDO_RECIPEPASS = 'FILL_ME_PLEASE';
} else {
    // We are reading it from a secrets file
    $PDO_RECIPEPASS = trim(file_get_contents($rv_serverrecipe_passfile));
}

try {
    $recipe_conn = new PDO($PDO_RECIPESERVER, $PDO_RECIPEUSER, $PDO_RECIPEPASS);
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
