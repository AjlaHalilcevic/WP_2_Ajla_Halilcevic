<?php

header("Content-Type: application/json; charset=utf-8");

require_once __DIR__ . "/db.php";

echo json_encode([
    "uspjeh" => true,
    "poruka" => "Uspjesno povezivanje s bazom dentacare."
]);