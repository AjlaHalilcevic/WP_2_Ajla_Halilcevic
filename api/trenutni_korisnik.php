<?php

header("Contnent-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/sesija.php";

if ($_SERVER["REQUEST_METHOD"] !== "GET") {

    http_response_code(405);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Metoda nije dozvoljena."
    ]);

    exit;

}

if (!isset($_SESSION["korisnik"])) {

    http_response_code(401);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Korisnik nije prijavljen."
    ]);

    exit;

}

http_response_code(200);

echo json_encode([
    "uspjeh" => true,
    "korisnik" => $_SESSION["korisnik"]
], JSON_UNESCAPED_UNICODE);