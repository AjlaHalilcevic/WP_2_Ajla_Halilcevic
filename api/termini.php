<?php

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/db.php";
require_once __DIR__ . "/autorizacija.php";

zahtijevajAdmina();

$metoda = $_SERVER["REQUEST_METHOD"];

try {

    if ($metoda === "GET") {

        $upit = $pdo->prepare(
            "SELECT
                termini.id,
                termini.pacijent_id,
                pacijenti.ime,
                pacijenti.prezime,
                termini.datum,
                termini.vrijeme,
                termini.status
            FROM termini
            INNER JOIN pacijenti
            ON termini.pacijent_id = pacijenti.id
            ORDER BY termini.datum ASC, termini.vrijeme ASC"
        );

        $upit->execute();

        $termini = $upit->fetchAll();

        http_response_code(200);

        echo json_encode([
            "uspjeh" => true,
            "podaci" => $termini
        ], JSON_UNESCAPED_UNICODE);

    } else {

        http_response_code(405);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Metoda nije dozvoljena."
        ]);
    }

} catch (PDOException $e) {

    http_response_code(500);

    error_log($e->getMessage());

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Greska prilikom ucitavanja termina."
    ], JSON_UNESCAPED_UNICODE);
}