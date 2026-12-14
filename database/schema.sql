SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS physiocare
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE physiocare;

DROP TABLE IF EXISTS sedinte;
DROP TABLE IF EXISTS categorii;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  parola_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categorii (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nume VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE sedinte (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  categorie_id INT UNSIGNED NULL,
  titlu VARCHAR(100) NOT NULL,
  efectuata BOOLEAN NOT NULL DEFAULT FALSE,
  tip ENUM('kinetoterapie', 'electroterapie', 'masaj') NOT NULL DEFAULT 'kinetoterapie',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_sedinte_user
    FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_sedinte_categorie
    FOREIGN KEY (categorie_id) REFERENCES categorii (id) ON DELETE SET NULL,
  INDEX idx_sedinte_user (user_id)
);

-- Date inițiale
INSERT INTO categorii (nume) VALUES ('Recuperare lombară'), ('Recuperare cervicală'), ('Membru inferior');

-- Utilizatori demo, parola pentru amândoi: parola123 (hash bcrypt, cost 10)
INSERT INTO users (id, nume, email, parola_hash) VALUES
  (1, 'Ana Demo', 'ana@physiocare.local', '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC'),
  (2, 'Bogdan Demo', 'bogdan@physiocare.local', '$2b$10$HFA5AEE1YiIQ3gqqta6b9.yxY9arLAxWj9EVfMuje3PeDMuipcoEC');

-- Ședințe diferite pentru fiecare utilizator (ca separarea datelor să se vadă)
INSERT INTO sedinte (user_id, categorie_id, titlu, efectuata, tip) VALUES
  (1, 1, 'Exerciții de stabilizare lombară', FALSE, 'kinetoterapie'),
  (1, 2, 'Terapie curenți interferențiali cervical', TRUE, 'electroterapie'),
  (1, 3, 'Masaj decontracturant gambă', FALSE, 'masaj'),
  (2, 1, 'Mobilizare articulară genunchi', FALSE, 'kinetoterapie'),
  (2, NULL, 'Evaluare funcțională generală', FALSE, 'kinetoterapie');