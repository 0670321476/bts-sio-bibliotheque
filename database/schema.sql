-- =========================================
-- BTS SIO - Schéma de Base de Données
-- Système de Gestion de Bibliothèque
-- =========================================

-- Créer la base de données
DROP DATABASE IF EXISTS bibliotheque;
CREATE DATABASE bibliotheque CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE bibliotheque;

-- =========================================
-- TABLE 1 : CATEGORIES
-- =========================================
CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- =========================================
-- TABLE 2 : AUTEURS
-- =========================================
CREATE TABLE auteurs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    biographie TEXT,
    nationalite VARCHAR(50),
    date_naissance DATE,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_nom (nom)
) ENGINE=InnoDB;

-- =========================================
-- TABLE 3 : LIVRES
-- =========================================
CREATE TABLE livres (
    id INT PRIMARY KEY AUTO_INCREMENT,
    isbn VARCHAR(20) UNIQUE,
    titre VARCHAR(200) NOT NULL,
    auteur_id INT NOT NULL,
    categorie_id INT NOT NULL,
    annee_publication SMALLINT,
    resume TEXT,
    nombre_exemplaires INT DEFAULT 1,
    nombre_disponibles INT DEFAULT 1,
    image_url VARCHAR(255),
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (auteur_id) REFERENCES auteurs(id) ON DELETE RESTRICT,
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE RESTRICT,
    INDEX idx_titre (titre),
    INDEX idx_isbn (isbn)
) ENGINE=InnoDB;

-- =========================================
-- TABLE 4 : UTILISATEURS
-- =========================================
CREATE TABLE utilisateurs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    numero_carte VARCHAR(20) UNIQUE NOT NULL,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    telephone VARCHAR(20),
    adresse TEXT,
    type_utilisateur ENUM('etudiant', 'personnel', 'externe') DEFAULT 'etudiant',
    statut ENUM('actif', 'suspendu', 'inactif') DEFAULT 'actif',
    date_inscription DATE DEFAULT (CURRENT_DATE),
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_numero_carte (numero_carte),
    INDEX idx_email (email)
) ENGINE=InnoDB;

-- =========================================
-- TABLE 5 : EMPRUNTS
-- =========================================
CREATE TABLE emprunts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    livre_id INT NOT NULL,
    utilisateur_id INT NOT NULL,
    date_emprunt DATE NOT NULL DEFAULT (CURRENT_DATE),
    date_retour_prevue DATE NOT NULL,
    date_retour_effective DATE NULL,
    statut ENUM('en_cours', 'retourne', 'en_retard') DEFAULT 'en_cours',
    commentaire TEXT,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (livre_id) REFERENCES livres(id) ON DELETE RESTRICT,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE RESTRICT,
    INDEX idx_statut (statut),
    INDEX idx_dates (date_emprunt, date_retour_prevue)
) ENGINE=InnoDB;

-- =========================================
-- TABLE 6 : RESERVATIONS
-- =========================================
CREATE TABLE reservations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    livre_id INT NOT NULL,
    utilisateur_id INT NOT NULL,
    date_reservation DATE NOT NULL DEFAULT (CURRENT_DATE),
    statut ENUM('en_attente', 'disponible', 'annulee', 'recuperee') DEFAULT 'en_attente',
    date_expiration DATE,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (livre_id) REFERENCES livres(id) ON DELETE CASCADE,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
    INDEX idx_statut (statut),
    INDEX idx_date_reservation (date_reservation)
) ENGINE=InnoDB;

-- =========================================
-- TABLE 7 : AVIS
-- =========================================
CREATE TABLE avis (
    id INT PRIMARY KEY AUTO_INCREMENT,
    livre_id INT NOT NULL,
    utilisateur_id INT NOT NULL,
    note INT NOT NULL CHECK (note BETWEEN 1 AND 5),
    commentaire TEXT,
    date_avis DATE DEFAULT (CURRENT_DATE),
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (livre_id) REFERENCES livres(id) ON DELETE CASCADE,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
    UNIQUE KEY unique_avis (livre_id, utilisateur_id),
    INDEX idx_note (note)
) ENGINE=InnoDB;

-- =========================================
-- VUES UTILES
-- =========================================

-- Vue : Livres avec leurs auteurs et catégories
CREATE VIEW v_livres_complets AS
SELECT
    l.id,
    l.isbn,
    l.titre,
    l.annee_publication,
    l.resume,
    l.nombre_exemplaires,
    l.nombre_disponibles,
    l.image_url,
    CONCAT(a.prenom, ' ', a.nom) AS auteur_nom,
    a.id AS auteur_id,
    c.nom AS categorie_nom,
    c.id AS categorie_id,
    COALESCE(AVG(av.note), 0) AS note_moyenne,
    COUNT(DISTINCT av.id) AS nombre_avis
FROM livres l
JOIN auteurs a ON l.auteur_id = a.id
JOIN categories c ON l.categorie_id = c.id
LEFT JOIN avis av ON l.id = av.livre_id
GROUP BY l.id, l.isbn, l.titre, l.annee_publication, l.resume,
         l.nombre_exemplaires, l.nombre_disponibles, l.image_url,
         a.prenom, a.nom, a.id, c.nom, c.id;

-- Vue : Emprunts en cours avec détails
CREATE VIEW v_emprunts_actifs AS
SELECT
    e.id,
    e.date_emprunt,
    e.date_retour_prevue,
    e.statut,
    CONCAT(u.prenom, ' ', u.nom) AS utilisateur_nom,
    u.numero_carte,
    u.email,
    l.titre AS livre_titre,
    l.isbn,
    CONCAT(a.prenom, ' ', a.nom) AS auteur_nom,
    DATEDIFF(CURRENT_DATE, e.date_retour_prevue) AS jours_retard
FROM emprunts e
JOIN utilisateurs u ON e.utilisateur_id = u.id
JOIN livres l ON e.livre_id = l.id
JOIN auteurs a ON l.auteur_id = a.id
WHERE e.statut IN ('en_cours', 'en_retard');

-- =========================================
-- TRIGGERS
-- =========================================

-- Trigger : Mettre à jour le nombre de livres disponibles lors d'un emprunt
DELIMITER //

CREATE TRIGGER after_emprunt_insert
AFTER INSERT ON emprunts
FOR EACH ROW
BEGIN
    IF NEW.statut = 'en_cours' THEN
        UPDATE livres
        SET nombre_disponibles = nombre_disponibles - 1
        WHERE id = NEW.livre_id AND nombre_disponibles > 0;
    END IF;
END//

-- Trigger : Mettre à jour le nombre de livres disponibles lors d'un retour
CREATE TRIGGER after_emprunt_update
AFTER UPDATE ON emprunts
FOR EACH ROW
BEGIN
    IF OLD.statut = 'en_cours' AND NEW.statut = 'retourne' THEN
        UPDATE livres
        SET nombre_disponibles = nombre_disponibles + 1
        WHERE id = NEW.livre_id;
    END IF;
END//

-- Trigger : Vérifier et marquer les emprunts en retard
CREATE TRIGGER check_emprunt_retard
BEFORE UPDATE ON emprunts
FOR EACH ROW
BEGIN
    IF NEW.statut = 'en_cours' AND CURRENT_DATE > NEW.date_retour_prevue THEN
        SET NEW.statut = 'en_retard';
    END IF;
END//

DELIMITER ;

-- =========================================
-- PROCÉDURES STOCKÉES
-- =========================================

DELIMITER //

-- Procédure : Emprunter un livre
CREATE PROCEDURE emprunter_livre(
    IN p_livre_id INT,
    IN p_utilisateur_id INT,
    IN p_duree_jours INT
)
BEGIN
    DECLARE v_disponibles INT;

    -- Vérifier la disponibilité
    SELECT nombre_disponibles INTO v_disponibles
    FROM livres WHERE id = p_livre_id;

    IF v_disponibles > 0 THEN
        INSERT INTO emprunts (livre_id, utilisateur_id, date_emprunt, date_retour_prevue)
        VALUES (p_livre_id, p_utilisateur_id, CURRENT_DATE, DATE_ADD(CURRENT_DATE, INTERVAL p_duree_jours DAY));

        SELECT 'Emprunt créé avec succès' AS message, LAST_INSERT_ID() AS emprunt_id;
    ELSE
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Aucun exemplaire disponible';
    END IF;
END//

-- Procédure : Retourner un livre
CREATE PROCEDURE retourner_livre(IN p_emprunt_id INT)
BEGIN
    UPDATE emprunts
    SET date_retour_effective = CURRENT_DATE,
        statut = 'retourne'
    WHERE id = p_emprunt_id AND statut IN ('en_cours', 'en_retard');

    SELECT 'Livre retourné avec succès' AS message;
END//

DELIMITER ;
