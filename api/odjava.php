<?php

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/sesija.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    http_response_code(405);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Metoda nije dozvoljena."
    ]);
    
    exit;

}

$tipSadrzaja = strtolower(
    trim(explode(";", $_SERVER["CONTENT_TYPE"] ?? "")[0])
);

if ($tipSadrzaja !== "application/json") {

    http_response_code(415);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Ocekivan je JSON format."
    ]);

    exit;

}

$_SESSION = [];

if (ini_get("session.use_cookies")) {

    $parametri = session_get_cookie_params();

    setcookie(session_name(), "", [
        "expires" => time() - 3600,
        "path" => $parametri["path"],
        "domain" => $parametri["domain"],
        "secure" => $parametri["secure"],
        "httponly" => $parametri["httponly"],
        "samesite" => $parametri["samesite"]
    ]);
}

session_destroy();

http_response_code(200);

echo json_encode([
    "uspjeh" => true,
    "poruka" => "Uspjesno ste se odjavili."
], JSON_UNESCAPED_UNICODE);