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

    } elseif ($metoda === "POST") {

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

        $podaci = json_decode(file_get_contents("php://input"), true);

        if (!is_array($podaci)) {

            http_response_code(400);

            echo json_encode([
                "uspjeh" => false,
                "poruka" => "Podaci nisu ispravno uneseni."
            ]);

            exit;

        }

        $pacijent_id = filter_var(
            $podaci["pacijent_id"] ?? null,
            FILTER_VALIDATE_INT,
            ["options" => ["min_range" => 1]]
        );

        $datum = $podaci["datum"] ?? "";
        $vrijeme = $podaci["vrijeme"] ?? "";

        if (!$pacijent_id ||
            !is_string($datum) ||
            !is_string($vrijeme) ||
            $datum === "" ||
            $vrijeme === "") {

            http_response_code(400);

            echo json_encode([
                "uspjeh" => false,
                "poruka" => "Sva polja su obavezna."
            ]);

            exit;

        }

        if (!preg_match('/^\d{4}-\d{2}-\d{2}$/D', $datum) ||
            !preg_match('/^\d{2}:\d{2}$/D', $vrijeme)) {

            http_response_code(400);

            echo json_encode([
                "uspjeh" => false,
                "poruka" => "Datum ili vrijeme nisu ispravni."
            ]);

            exit;
        }

        $zona = new DateTimeZone("Europe/Sarajevo");

        $datumVrijeme = DateTimeImmutable::createFromFormat(
            "!Y-m-d H:i",
            $datum . " " . $vrijeme,
            $zona
        );

        $trenutnoVrijeme = new DateTimeImmutable(
            "now", $zona
        );

        if (!$datumVrijeme ||
            $datumVrijeme->format("Y-m-d H:i") !==
                $datum . " " . $vrijeme ||
            $datumVrijeme <= $trenutnoVrijeme) {

            http_response_code(400);

            echo json_encode([
                "uspjeh" => false,
                "poruka" => "Termin mora biti u buducnosti i imati ispravan datum i vrijeme."
            ]);

            exit;

        }

        $provjera = $pdo->prepare(
            "SELECT id FROM pacijenti
            WHERE id = :id"
        );

        $provjera->bindValue(
            ":id",
            $pacijent_id,
            PDO::PARAM_INT
        );

        $provjera->execute();

        if (!$provjera->fetch()) {

            http_response_code(404);

            echo json_encode([
                "uspjeh" => false,
                "poruka" => "Pacijent nije pronadjen"
            ]);

            exit;

        }

        $upit = $pdo->prepare(
            "INSERT INTO termini
            (pacijent_id, datum, vrijeme, status)
            VALUES
            (:pacijent_id, :datum, :vrijeme, :status)"
        );

        $upit->bindValue(
            ":pacijent_id", $pacijent_id, PDO::PARAM_INT
        );

        $upit->bindValue(
            ":datum", $datum, PDO::PARAM_STR
        );

        $upit->bindValue(
            ":vrijeme", $vrijeme, PDO::PARAM_STR
        );

        $upit->bindValue(
            ":status", "Zakazan", PDO::PARAM_STR
        );

        $upit->execute();

        http_response_code(201);

        echo json_encode([
            "uspjeh" => true,
            "poruka" => "Termin je uspjesno zakazan.",
            "id" => $pdo->lastInsertId()
        ], JSON_UNESCAPED_UNICODE);

    } else {

        http_response_code(405);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Metoda nije dozvoljena."
        ]);
    }

} catch (PDOException $e) {

    $kodGreske = (int) $e->errorInfo[1] ?? 0;

    if ($kodGreske === 1062) {

        http_response_code(409);

        echo json_encode([
            "uspjeh" => false,
            "poruka" =>"Odabrani termin je vec zauzet."
        ]);

    } elseif ($kodGreske == 1452) {

        http_response_code(404);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Pacijent nije pronadjen."
        ]);

    } else {

        http_response_code(500);

        error_log($e->getMessage());

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Greska prilikom ucitavanja termina."
        ], JSON_UNESCAPED_UNICODE);
    }
}