CREATE DATABASE IF NOT EXISTS dentacare
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE dentacare;

CREATE TABLE IF NOT EXISTS pacijenti (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ime VARCHAR(50) NOT NULL,
    prezime VARCHAR(50) NOT NULL,
    telefon VARCHAR(20) NOT NULL,
    datum_rodjenja DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS termini (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pacijent_id INT NOT NULL,
    datum DATE NOT NULL,
    vrijeme TIME NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Zakazan',
    aktivni_slot TINYINT GENERATED ALWAYS AS (
        CASE
            WHEN status = 'Otkazan' THEN NULL
            ELSE 1
        END
    ) STORED,

    UNIQUE KEY jedinstveni_termin (datum, vrijeme, aktivni_slot),
    FOREIGN KEY (pacijent_id) REFERENCES pacijenti(id) 
);

CREATE TABLE IF NOT EXISTS pregledi (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pacijent_id INT NOT NULL,
    datum DATE NOT NULL,
    opis TEXT NOT NULL,
    cijena DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (pacijent_id) REFERENCES pacijenti(id)
);

CREATE TABLE IF NOT EXISTS korisnici (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ime VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    lozinka VARCHAR(255) NOT NULL,
    uloga ENUM('admin', 'korisnik') NOT NULL DEFAULT 'korisnik'
);

INSERT INTO pacijenti (id, ime, prezime, telefon, datum_rodjenja)
VALUES
    (1, 'Amina', 'Hodžić', '061 000 001', '1998-05-12'),
    (2, 'Adnan', 'Mešić', '061 000 002', '1985-09-23'),
    (3, 'Sara', 'Begović', '061 000 003', '2001-03-15'),
    (4, 'Emir', 'Kovačević', '061 000 004', '1992-11-08'),
    (5, 'Lejla', 'Hasanović', '061 000 005', '1995-07-19')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO termini (id, pacijent_id, datum, vrijeme, status)
VALUES
    (1, 1, '2027-01-04', '09:00:00', 'Zakazan'),
    (2, 2, '2027-01-04', '10:30:00', 'Zakazan'),
    (3, 3, '2026-12-28', '11:00:00', 'Završen'),
    (4, 4, '2027-01-05', '12:00:00', 'Otkazan'),
    (5, 5, '2027-01-06', '13:30:00', 'Zakazan')
ON DUPLICATE KEY UPDATE id = id;

INSERT INTO pregledi (id, pacijent_id, datum, opis, cijena)
VALUES
    (1, 1, '2026-12-10', 'Redovni stomatološki pregled', 30.00),
    (2, 2, '2026-12-15', 'Popravka zuba', 60.00),
    (3, 3, '2026-12-28', 'Uklanjanje zubnog kamenca', 50.00),
    (4, 4, '2026-12-20', 'Vađenje zuba', 80.00),
    (5, 5, '2026-12-22', 'Poliranje zuba', 40.00)
ON DUPLICATE KEY UPDATE id = id;