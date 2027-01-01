<?php

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/db.php";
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

$podaci = json_decode(
    file_get_contents("php://input"), true 
);

if (!is_array($podaci) ||
    !is_string($podaci["email"] ?? null) ||
    !is_string($podaci["lozinka"] ?? null)) {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Podaci nisu ispravno uneseni."
    ]);

    exit;

}

$email = strtolower(trim($podaci["email"]));
$lozinka = $podaci["lozinka"];

if ($email === "" || $lozinka === "") {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Sva polja su obavezna."
    ]);

    exit;

}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 100) {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "E-mail adresa nije ispravna."
    ]);

    exit;

}

if (strlen($lozinka) > 72 ||
    str_contains($lozinka, "\0")) {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Lozinka nije ispravna."
    ]);

    exit;

}

try {
    $upit = $pdo->prepare(
        "SELECT id, ime, email, lozinka, uloga
        FROM korisnici
        WHERE email = :email"
    );

    $upit->bindValue(":email", $email, PDO::PARAM_STR);
    $upit->execute();

    $korisnik = $upit->fetch();

    if (!$korisnik ||
        !password_verify($lozinka, $korisnik["lozinka"])) {

        http_response_code(401);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Pogresan e-mail ili lozinka."
        ]);

        exit;

    }

    session_regenerate_id(true);

    $_SESSION["korisnik"] = [
        "id" => $korisnik["id"],
        "ime" => $korisnik["ime"],
        "email" => $korisnik["email"],
        "uloga" => $korisnik["uloga"]
    ];

    http_response_code(200);

    echo json_encode([
        "uspjeh" => true,
        "poruka" => "Prijava je uspjesna.",
        "korisnik" => $_SESSION["korisnik"]
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {

    http_response_code(500);

    error_log($e->getMessage());

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Greska prilikom prijave."
    ]);
}