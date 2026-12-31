<?php

header("Content-Type: application/json; charset-utf-8");

require_once __DIR__ . "/db.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    http_response_code(405);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Metoda nije dozvoljena."
    ]);

    exit;
}

$podaci = json_decode(
    file_get_contents("php://input"), true
);

if (!is_array($podaci) ||
    !is_string($podaci["ime"] ?? null) ||
    !is_string($podaci["email"] ?? null) ||
    !is_string($podaci["lozinka"] ?? null)) {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Podaci nisu ispravno uneseni."
    ]);

    exit;
}

$ime = trim($podaci["ime"]);
$email = strtolower(trim($podaci["email"]));
$lozinka = $podaci["lozinka"];

if ($ime === "" || $email === "" || $lozinka === "") {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Sva polja su obavezna."
    ]);

    exit;

}

if (mb_strlen($ime) > 100) {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Ime moze imati najvise 100 znakova."
    ]);

    exit;

}

if (!filter_var($email, FILTER_VALIDATE_EMAIL) ||
    strlen($email) > 100) {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "e-mail adresa nije ispravna."
    ]);

    exit;

}

if (mb_strlen($lozinka) < 8 ||
    strlen($lozinka) > 72 ||
    str_contains($lozinka, "\0")) {

    http_response_code(400);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Lozinka mora imati najmanje 8 znakova."
    ]);

    exit;

}

try {

    $provjera = $pdo->prepare(
        "SELECT id FROM korisnici WHERE email = :email"
    );

    $provjera->bindValue(":email", $email, PDO::PARAM_STR);
    $provjera->execute();

    if ($provjera->fetch()) {

        http_response_code(400);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Korisnik sa ovom e-mail adresom vec postoji."
        ]);

        exit;

    }

    $hashLozinke = password_hash(
        $lozinka, PASSWORD_DEFAULT
    );

    $upit = $pdo->prepare(
        "INSERT INTO korisnici
        (ime, email, lozinka, uloga)
        VALUES (:ime, :email, :lozinka, :uloga)"
    );

    $upit->bindValue(":ime", $ime, PDO::PARAM_STR);
    $upit->bindValue(":email", $email, PDO::PARAM_STR);
    $upit->bindValue(":lozinka", $hashLozinke, PDO::PARAM_STR);
    $upit->bindValue(":uloga", "korisnik", PDO::PARAM_STR);

    $upit->execute();

    http_response_code(201);

    echo json_encode([
        "uspjeh" => true,
        "poruka" => "Registracija je uspjesna."
    ]);

} catch (PDOException $e) {

    if (($e->errorInfo[1] ?? 0) == 1062) {

        http_response_code(409);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "E-mail adresa vec postoji."
        ]);

    } else {

        http_response_code(500);

        error_log($e->getMessage());

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Greska prilikom registracije."
        ]);
    }
} 

