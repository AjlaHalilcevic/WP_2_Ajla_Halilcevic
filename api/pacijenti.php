<?php

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

require_once __DIR__ . "/db.php";
require_once __DIR__ . "/autorizacija.php";

$metoda = $_SERVER["REQUEST_METHOD"];

zahtijevajPrijavu();

if ($metoda === "DELETE") {
    zahtijevajAdmina();
}

try {
    if ($metoda === "GET") {

    $upit = $pdo->prepare(
        "SELECT id, ime, prezime, telefon, datum_rodjenja
        FROM pacijenti
        ORDER BY id ASC"
    );

    $upit->execute();
    $pacijenti = $upit->fetchAll();

    echo json_encode([
        "uspjeh" => true,
        "podaci" => $pacijenti
    ], JSON_UNESCAPED_UNICODE);

    } elseif ($metoda === "POST" || $metoda === "PUT") {

    $podaci = json_decode(
        file_get_contents("php://input"), true
    );

    $polja = ["ime", "prezime", "telefon", "datum_rodjenja"];

    foreach ($polja as $polje) {
        if (!isset($podaci[$polje]) || !is_string($podaci[$polje])) {
            http_response_code(400);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Sva polja su obavezna."
        ]);

        exit;
        } 
    }

    $ime = trim($podaci["ime"]);
    $prezime = trim($podaci["prezime"]);
    $telefon = trim($podaci["telefon"]);
    $datum_rodjenja = trim($podaci["datum_rodjenja"]);
    
    if ($ime === "" || $prezime === "" ||
        $telefon === "" || $datum_rodjenja === "") {

        http_response_code(400);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Sva polja su obavezna."
        ]);

        exit;
    }

    if (mb_strlen($ime) > 50 || mb_strlen($prezime) > 50) {

        http_response_code(400);
    
        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Ime i prezime mogu imati najvise 50 znakova."
        ]);

        exit;
    }

    if (!preg_match('/^\+?[0-9][0-9\s-]{5,18}[0-9]$/', $telefon)) {

        http_response_code(400);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Broj telefona nije ispravno unesen."
        ]);

        exit;
    }

    $datum = DateTime::createFromFormat(
        "Y-m-d", $datum_rodjenja
    );

    if (!$datum ||
        $datum->format("Y-m-d") !== $datum_rodjenja ||
        $datum_rodjenja > date("Y-m-d")) {

        http_response_code(400);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Datum rodjenja nije ispravan."
        ]);

        exit;
    }

    if ($metoda === "POST") {
    
        $upit = $pdo->prepare(
            "INSERT INTO pacijenti
            (ime, prezime, telefon, datum_rodjenja)
            VALUES (:ime, :prezime, :telefon, :datum_rodjenja)"
        );

    } else {

        $id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

        if (!$id || $id < 1) {

            http_response_code(400);

            echo json_encode([
                "uspjeh" => false,
                "poruka" => "ID pacijenta nije ispravan."
            ]);

            exit;
        }

        $provjera = $pdo->prepare(
            "SELECT id FROM pacijenti WHERE id = :id"
        );

        $provjera->bindValue(":id", $id, PDO::PARAM_INT);
        $provjera->execute();

        if (!$provjera->fetch()) {

            http_response_code(404);

            echo json_encode([
                "uspjeh" => false,
                "poruka" => "Pacijent nije pronadjen."
            ]);
        
            exit;
        }

        $upit = $pdo->prepare(
            "UPDATE pacijenti
            SET ime = :ime,
                prezime = :prezime,
                telefon = :telefon,
                datum_rodjenja = :datum_rodjenja
            WHERE id = :id"
        );
        
        $upit->bindValue(":id", $id, PDO::PARAM_INT);
    }

    $upit->bindValue(":ime", $ime, PDO::PARAM_STR);
    $upit->bindValue(":prezime", $prezime, PDO::PARAM_STR);
    $upit->bindValue(":telefon", $telefon, PDO::PARAM_STR);
    $upit->bindValue(":datum_rodjenja", $datum_rodjenja, PDO::PARAM_STR);

    $upit->execute();

    if ($metoda === "POST") {

        http_response_code(201);

        echo json_encode([
            "uspjeh" => true,
            "poruka" => "Pacijent je uspjesno dodat.",
            "id" => $pdo->lastInsertId()
        ], JSON_UNESCAPED_UNICODE);

    } else {

        http_response_code(200);

        echo json_encode([
            "uspjeh" => true,
            "poruka" => "Podaci pacijenta su uspjesno izmijenjeni.",
            "id" => $id
        ], JSON_UNESCAPED_UNICODE);
    }

    } elseif ($metoda === "DELETE") {

        $id = filter_input(INPUT_GET, "id", FILTER_VALIDATE_INT);

        if (!$id || $id < 1) {

        http_response_code(400);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "ID pacijenta nije ispravan."
        ]);

        exit;
    } 

    $upit = $pdo->prepare(
        "DELETE FROM pacijenti WHERE id = :id"
    );

    $upit->bindValue(":id", $id, PDO::PARAM_INT);
    $upit->execute();

    if ($upit->rowCount() === 0) {

    http_response_code(404);

    echo json_encode([
        "uspjeh" => false,
        "poruka" => "Pacijent nije pronadjen."
    ]);

    } else {
        http_response_code(200);

        echo json_encode([
            "uspjeh" => true,
            "poruka" => "Pacijent je uspjesno obrisan."
        ], JSON_UNESCAPED_UNICODE);
    }

    } else {

        http_response_code(405);

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Metoda nije dozvoljena."
        ]);
    }
    
    } catch (PDOException $e) {

        if (($e->errorInfo[1] ?? 0) == 1451) {

            http_response_code(409);

            echo json_encode([
                "uspjeh" => false,
                "poruka" => "Pacijent ima povezane termine ili preglede i ne moze se obrisati."
            ], JSON_UNESCAPED_UNICODE);
        } else {

        http_response_code(500);

        error_log($e->getMessage());

        echo json_encode([
            "uspjeh" => false,
            "poruka" => "Greska pri radu s bazom."
        ], JSON_UNESCAPED_UNICODE);
    }
}

