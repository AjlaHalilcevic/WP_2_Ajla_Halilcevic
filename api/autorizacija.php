<?php

require_once __DIR__ . "/sesija.php";

function zahtijevajPrijavu() {

    if (!isset($_SESSION["korisnik"])) {

        http_response_code(401);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Morate biti prijavljeni."
        ], JSON_UNESCAPED_UNICODE);

        exit;

    }

    return $_SESSION["korisnik"];

}

function zahtijevajAdmina() {

    $korisnik = zahtijevajPrijavu();

    if ($korisnik["uloga"] !== "admin") {

        http_response_code(403);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Nemate dozvolu za ovu radnju."
        ], JSON_UNESCAPED_UNICODE);

        exit;

    }

    return $korisnik;
    
}