<?php

$host = "127.0.0.1";
$baza = "dentacare";
$korisnik = "root";
$lozinka = "";

try {
    $pdo = new PDO(
        "mysql:host=$host;port=3306;dbname=$baza;charset=utf8mb4",
        $korisnik,
        $lozinka
    );

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);

} catch (PDOException $e) {
    http_response_code(500);
    header("Content-Type: application/json; charset=utf-8");

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Greska pri povezivanju s bazom."
    ]);

    exit;
}