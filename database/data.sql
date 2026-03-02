-- =========================================
-- BTS SIO - Données de Démonstration
-- Système de Gestion de Bibliothèque
-- =========================================

USE bibliotheque;

-- =========================================
-- CATÉGORIES
-- =========================================
INSERT INTO categories (nom, description) VALUES
('Roman', 'Œuvres de fiction narrative'),
('Science-Fiction', 'Fiction spéculative et futuriste'),
('Thriller', 'Romans à suspense et policiers'),
('Informatique', 'Livres techniques sur la programmation et les technologies'),
('Développement Personnel', 'Livres sur l''amélioration personnelle'),
('Histoire', 'Ouvrages historiques et documentaires'),
('Philosophie', 'Textes philosophiques et réflexions'),
('Jeunesse', 'Livres pour enfants et adolescents'),
('BD/Comics', 'Bandes dessinées et romans graphiques'),
('Poésie', 'Recueils de poésie');

-- =========================================
-- AUTEURS
-- =========================================
INSERT INTO auteurs (nom, prenom, nationalite, date_naissance, biographie) VALUES
('Hugo', 'Victor', 'Française', '1802-02-26', 'Poète, dramaturge, écrivain, romancier et dessinateur romantique français'),
('Orwell', 'George', 'Britannique', '1903-06-25', 'Écrivain, journaliste et essayiste britannique'),
('Christie', 'Agatha', 'Britannique', '1890-09-15', 'Femme de lettres britannique, auteure de romans policiers'),
('Martin', 'Robert', 'Américaine', '1952-12-05', 'Consultant et auteur sur le génie logiciel'),
('Tolkien', 'J.R.R.', 'Britannique', '1892-01-03', 'Écrivain, poète, philologue, essayiste et professeur britannique'),
('Rowling', 'J.K.', 'Britannique', '1965-07-31', 'Romancière et scénariste britannique'),
('Asimov', 'Isaac', 'Américaine', '1920-01-02', 'Écrivain américain de science-fiction et de vulgarisation scientifique'),
('Camus', 'Albert', 'Française', '1913-11-07', 'Écrivain, philosophe, romancier, dramaturge et nouvelliste français'),
('Dumas', 'Alexandre', 'Française', '1802-07-24', 'Écrivain français, auteur de romans historiques'),
('Verne', 'Jules', 'Française', '1828-02-08', 'Écrivain français, auteur de romans d''aventures et de science-fiction');

-- =========================================
-- LIVRES
-- =========================================
INSERT INTO livres (isbn, titre, auteur_id, categorie_id, annee_publication, resume, nombre_exemplaires, nombre_disponibles, image_url) VALUES
('978-2070360017', 'Les Misérables', 1, 1, 1862, 'Roman social décrivant la vie de miséreux dans Paris et la France du XIXe siècle.', 3, 3, NULL),
('978-0451524935', '1984', 2, 2, 1949, 'Dystopie totalitaire où Big Brother surveille tous les citoyens.', 5, 4, NULL),
('978-0062073488', 'Le Crime de l''Orient-Express', 3, 3, 1934, 'Hercule Poirot enquête sur un meurtre dans le célèbre train.', 2, 2, NULL),
('978-0132350884', 'Clean Code', 4, 4, 2008, 'Guide des bonnes pratiques de développement logiciel.', 4, 3, NULL),
('978-0137081073', 'The Clean Coder', 4, 4, 2011, 'Conduite professionnelle pour les développeurs de logiciels.', 3, 3, NULL),
('978-0544003415', 'Le Seigneur des Anneaux', 5, 2, 1954, 'Épopée fantasy suivant la quête pour détruire l''Anneau Unique.', 4, 3, NULL),
('978-0545162074', 'Harry Potter à l''école des sorciers', 6, 8, 1997, 'Un jeune sorcier découvre son héritage magique.', 6, 5, NULL),
('978-0553293357', 'Fondation', 7, 2, 1951, 'Saga de science-fiction sur la chute et la renaissance d''un empire galactique.', 2, 2, NULL),
('978-2070360024', 'L''Étranger', 8, 7, 1942, 'Roman philosophique sur l''absurdité de l''existence.', 3, 2, NULL),
('978-2253002864', 'Les Trois Mousquetaires', 9, 1, 1844, 'Aventures de d''Artagnan et ses compagnons au service du roi.', 3, 3, NULL),
('978-2253006329', 'Vingt mille lieues sous les mers', 10, 2, 1870, 'Voyage extraordinaire à bord du sous-marin Nautilus.', 2, 1, NULL),
('978-0201616224', 'The Pragmatic Programmer', 4, 4, 1999, 'Conseils pratiques pour devenir un meilleur programmeur.', 3, 3, NULL);

-- =========================================
-- UTILISATEURS
-- =========================================
INSERT INTO utilisateurs (numero_carte, nom, prenom, email, telephone, adresse, type_utilisateur, statut) VALUES
('ETU001', 'Dupont', 'Jean', 'jean.dupont@bts-sio.fr', '0601020304', '12 Rue de la République, 75001 Paris', 'etudiant', 'actif'),
('ETU002', 'Martin', 'Sophie', 'sophie.martin@bts-sio.fr', '0602030405', '34 Avenue des Champs, 75008 Paris', 'etudiant', 'actif'),
('ETU003', 'Bernard', 'Lucas', 'lucas.bernard@bts-sio.fr', '0603040506', '56 Boulevard Saint-Michel, 75005 Paris', 'etudiant', 'actif'),
('ETU004', 'Petit', 'Emma', 'emma.petit@bts-sio.fr', '0604050607', '78 Rue de Rivoli, 75004 Paris', 'etudiant', 'actif'),
('PER001', 'Moreau', 'Pierre', 'pierre.moreau@bts-sio.fr', '0605060708', '90 Rue du Faubourg, 75010 Paris', 'personnel', 'actif'),
('PER002', 'Dubois', 'Marie', 'marie.dubois@bts-sio.fr', '0606070809', '23 Place de la Bastille, 75011 Paris', 'personnel', 'actif'),
('EXT001', 'Laurent', 'Thomas', 'thomas.laurent@email.fr', '0607080910', '45 Rue de Vaugirard, 75015 Paris', 'externe', 'actif'),
('ETU005', 'Leroy', 'Camille', 'camille.leroy@bts-sio.fr', '0608091011', '67 Avenue Montaigne, 75008 Paris', 'etudiant', 'actif'),
('ETU006', 'Roux', 'Antoine', 'antoine.roux@bts-sio.fr', '0609101112', '89 Rue La Fayette, 75009 Paris', 'etudiant', 'suspendu'),
('ETU007', 'Fournier', 'Léa', 'lea.fournier@bts-sio.fr', '0610111213', '12 Boulevard Haussmann, 75009 Paris', 'etudiant', 'actif');

-- =========================================
-- EMPRUNTS
-- =========================================
INSERT INTO emprunts (livre_id, utilisateur_id, date_emprunt, date_retour_prevue, date_retour_effective, statut) VALUES
-- Emprunts terminés
(1, 1, DATE_SUB(CURRENT_DATE, INTERVAL 30 DAY), DATE_SUB(CURRENT_DATE, INTERVAL 16 DAY), DATE_SUB(CURRENT_DATE, INTERVAL 15 DAY), 'retourne'),
(4, 2, DATE_SUB(CURRENT_DATE, INTERVAL 25 DAY), DATE_SUB(CURRENT_DATE, INTERVAL 11 DAY), DATE_SUB(CURRENT_DATE, INTERVAL 10 DAY), 'retourne'),

-- Emprunts en cours
(2, 1, DATE_SUB(CURRENT_DATE, INTERVAL 10 DAY), DATE_ADD(CURRENT_DATE, INTERVAL 4 DAY), NULL, 'en_cours'),
(6, 3, DATE_SUB(CURRENT_DATE, INTERVAL 7 DAY), DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY), NULL, 'en_cours'),
(7, 4, DATE_SUB(CURRENT_DATE, INTERVAL 5 DAY), DATE_ADD(CURRENT_DATE, INTERVAL 9 DAY), NULL, 'en_cours'),
(4, 5, DATE_SUB(CURRENT_DATE, INTERVAL 3 DAY), DATE_ADD(CURRENT_DATE, INTERVAL 11 DAY), NULL, 'en_cours'),

-- Emprunts en retard
(9, 2, DATE_SUB(CURRENT_DATE, INTERVAL 20 DAY), DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY), NULL, 'en_retard'),
(11, 8, DATE_SUB(CURRENT_DATE, INTERVAL 18 DAY), DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY), NULL, 'en_retard');

-- =========================================
-- RÉSERVATIONS
-- =========================================
INSERT INTO reservations (livre_id, utilisateur_id, date_reservation, statut, date_expiration) VALUES
(11, 3, DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY), 'en_attente', DATE_ADD(CURRENT_DATE, INTERVAL 5 DAY)),
(2, 5, DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY), 'en_attente', DATE_ADD(CURRENT_DATE, INTERVAL 6 DAY)),
(7, 7, CURRENT_DATE, 'en_attente', DATE_ADD(CURRENT_DATE, INTERVAL 7 DAY));

-- =========================================
-- AVIS
-- =========================================
INSERT INTO avis (livre_id, utilisateur_id, note, commentaire, date_avis) VALUES
(1, 1, 5, 'Un chef-d''œuvre intemporel ! L''histoire est bouleversante et les personnages inoubliables.', DATE_SUB(CURRENT_DATE, INTERVAL 14 DAY)),
(2, 2, 5, 'Visionnaire et effrayant. Plus pertinent que jamais en 2024.', DATE_SUB(CURRENT_DATE, INTERVAL 9 DAY)),
(4, 2, 5, 'Indispensable pour tout développeur qui se respecte. A changé ma façon de coder.', DATE_SUB(CURRENT_DATE, INTERVAL 9 DAY)),
(4, 5, 4, 'Très bon livre, même si certains exemples sont en Java. Les principes restent universels.', DATE_SUB(CURRENT_DATE, INTERVAL 2 DAY)),
(6, 3, 5, 'La meilleure trilogie fantasy de tous les temps. Immersion totale.', DATE_SUB(CURRENT_DATE, INTERVAL 6 DAY)),
(7, 4, 5, 'Magique ! J''ai redécouvert ce livre avec autant de plaisir.', DATE_SUB(CURRENT_DATE, INTERVAL 4 DAY)),
(7, 7, 4, 'Excellent pour la jeunesse, un univers captivant.', DATE_SUB(CURRENT_DATE, INTERVAL 1 DAY)),
(9, 2, 4, 'Court mais profond. Camus pose des questions essentielles.', DATE_SUB(CURRENT_DATE, INTERVAL 19 DAY)),
(3, 1, 5, 'Agatha Christie au sommet de son art. Le twist final est génial !', DATE_SUB(CURRENT_DATE, INTERVAL 29 DAY)),
(1, 3, 5, 'Un monument de la littérature française. Émouvant du début à la fin.', DATE_SUB(CURRENT_DATE, INTERVAL 20 DAY));

-- =========================================
-- STATISTIQUES
-- =========================================

-- Afficher quelques statistiques
SELECT '=== STATISTIQUES DE LA BIBLIOTHÈQUE ===' AS '';

SELECT
    COUNT(*) AS total_livres,
    SUM(nombre_exemplaires) AS total_exemplaires,
    SUM(nombre_disponibles) AS exemplaires_disponibles
FROM livres;

SELECT
    COUNT(*) AS total_utilisateurs,
    SUM(CASE WHEN type_utilisateur = 'etudiant' THEN 1 ELSE 0 END) AS etudiants,
    SUM(CASE WHEN type_utilisateur = 'personnel' THEN 1 ELSE 0 END) AS personnel,
    SUM(CASE WHEN type_utilisateur = 'externe' THEN 1 ELSE 0 END) AS externes
FROM utilisateurs;

SELECT
    COUNT(*) AS total_emprunts,
    SUM(CASE WHEN statut = 'en_cours' THEN 1 ELSE 0 END) AS en_cours,
    SUM(CASE WHEN statut = 'en_retard' THEN 1 ELSE 0 END) AS en_retard,
    SUM(CASE WHEN statut = 'retourne' THEN 1 ELSE 0 END) AS retournes
FROM emprunts;

SELECT '=== TOP 5 DES LIVRES LES MIEUX NOTÉS ===' AS '';
SELECT
    l.titre,
    CONCAT(a.prenom, ' ', a.nom) AS auteur,
    ROUND(AVG(av.note), 2) AS note_moyenne,
    COUNT(av.id) AS nombre_avis
FROM livres l
JOIN auteurs a ON l.auteur_id = a.id
JOIN avis av ON l.id = av.livre_id
GROUP BY l.id, l.titre, a.prenom, a.nom
ORDER BY note_moyenne DESC, nombre_avis DESC
LIMIT 5;
