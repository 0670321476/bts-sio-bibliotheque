# Requêtes SQL pour la Démonstration

Requêtes prêtes à copier-coller dans Adminer pendant votre présentation.

## 1. Vue d'ensemble - Statistiques

```sql
-- Nombre total de livres
SELECT COUNT(*) AS total_livres FROM livres;

-- Nombre d'utilisateurs
SELECT COUNT(*) AS total_utilisateurs FROM utilisateurs;

-- Emprunts actifs
SELECT COUNT(*) AS emprunts_actifs
FROM emprunts
WHERE statut = 'en_cours';

-- Emprunts en retard
SELECT COUNT(*) AS emprunts_retard
FROM emprunts
WHERE statut = 'en_retard';
```

## 2. Requêtes avec jointures

### Liste des livres avec auteurs et catégories
```sql
SELECT
    l.titre,
    CONCAT(a.prenom, ' ', a.nom) AS auteur,
    c.nom AS categorie,
    l.annee_publication,
    l.nombre_disponibles
FROM livres l
JOIN auteurs a ON l.auteur_id = a.id
JOIN categories c ON l.categorie_id = c.id
ORDER BY l.titre
LIMIT 10;
```

### Emprunts en cours avec détails complets
```sql
SELECT
    CONCAT(u.prenom, ' ', u.nom) AS utilisateur,
    l.titre AS livre,
    e.date_emprunt,
    e.date_retour_prevue,
    DATEDIFF(CURRENT_DATE, e.date_retour_prevue) AS jours_retard,
    e.statut
FROM emprunts e
JOIN utilisateurs u ON e.utilisateur_id = u.id
JOIN livres l ON e.livre_id = l.id
WHERE e.statut IN ('en_cours', 'en_retard')
ORDER BY e.date_emprunt DESC;
```

### Livres les mieux notés
```sql
SELECT
    l.titre,
    CONCAT(a.prenom, ' ', a.nom) AS auteur,
    ROUND(AVG(av.note), 2) AS note_moyenne,
    COUNT(av.id) AS nombre_avis
FROM livres l
JOIN auteurs a ON l.auteur_id = a.id
LEFT JOIN avis av ON l.id = av.livre_id
GROUP BY l.id, l.titre, a.prenom, a.nom
HAVING note_moyenne IS NOT NULL
ORDER BY note_moyenne DESC, nombre_avis DESC
LIMIT 5;
```

## 3. Utilisation des VUES

### Vue v_livres_complets
```sql
-- Voir tous les livres avec informations complètes
SELECT * FROM v_livres_complets
ORDER BY note_moyenne DESC
LIMIT 10;
```

### Vue v_emprunts_actifs
```sql
-- Voir uniquement les emprunts en retard
SELECT * FROM v_emprunts_actifs
WHERE jours_retard > 0
ORDER BY jours_retard DESC;
```

## 4. Démonstration des TRIGGERS

### Avant : Vérifier le nombre de livres disponibles
```sql
SELECT id, titre, nombre_disponibles
FROM livres
WHERE id = 1;
```

### Créer un emprunt (le trigger va automatiquement décrémenter)
```sql
INSERT INTO emprunts (livre_id, utilisateur_id, date_emprunt, date_retour_prevue)
VALUES (1, 1, CURRENT_DATE, DATE_ADD(CURRENT_DATE, INTERVAL 14 DAY));
```

### Après : Vérifier que le nombre a diminué automatiquement
```sql
SELECT id, titre, nombre_disponibles
FROM livres
WHERE id = 1;
```

### Retourner le livre (le trigger va automatiquement incrémenter)
```sql
UPDATE emprunts
SET date_retour_effective = CURRENT_DATE,
    statut = 'retourne'
WHERE id = LAST_INSERT_ID();
```

### Vérifier que le nombre est revenu à la normale
```sql
SELECT id, titre, nombre_disponibles
FROM livres
WHERE id = 1;
```

## 5. Utilisation des PROCÉDURES STOCKÉES

### Emprunter un livre via procédure
```sql
-- Emprunter le livre ID 2 pour l'utilisateur ID 3, durée 21 jours
CALL emprunter_livre(2, 3, 21);
```

### Retourner un livre via procédure
```sql
-- Retourner l'emprunt ID 5
CALL retourner_livre(5);
```

## 6. Requêtes avancées

### Utilisateurs avec le plus d'emprunts
```sql
SELECT
    CONCAT(u.prenom, ' ', u.nom) AS utilisateur,
    COUNT(e.id) AS nombre_emprunts,
    COUNT(CASE WHEN e.statut = 'en_retard' THEN 1 END) AS emprunts_retard
FROM utilisateurs u
LEFT JOIN emprunts e ON u.id = e.utilisateur_id
GROUP BY u.id, u.prenom, u.nom
ORDER BY nombre_emprunts DESC
LIMIT 10;
```

### Catégories les plus empruntées
```sql
SELECT
    c.nom AS categorie,
    COUNT(e.id) AS nombre_emprunts
FROM categories c
JOIN livres l ON c.id = l.categorie_id
JOIN emprunts e ON l.id = e.livre_id
GROUP BY c.id, c.nom
ORDER BY nombre_emprunts DESC;
```

### Livres jamais empruntés
```sql
SELECT
    l.titre,
    CONCAT(a.prenom, ' ', a.nom) AS auteur,
    c.nom AS categorie
FROM livres l
JOIN auteurs a ON l.auteur_id = a.id
JOIN categories c ON l.categorie_id = c.id
LEFT JOIN emprunts e ON l.id = e.livre_id
WHERE e.id IS NULL
ORDER BY l.titre;
```

## 7. Modifications de la BDD en direct

### Exemple 1 : Ajouter une colonne
```sql
-- Ajouter la colonne editeur
ALTER TABLE livres
ADD COLUMN editeur VARCHAR(100);

-- Remplir avec des données
UPDATE livres SET editeur = 'Gallimard' WHERE id = 1;
UPDATE livres SET editeur = 'Secker & Warburg' WHERE id = 2;
UPDATE livres SET editeur = 'HarperCollins' WHERE id = 3;

-- Vérifier
SELECT titre, editeur FROM livres WHERE editeur IS NOT NULL;
```

### Exemple 2 : Créer une nouvelle table
```sql
-- Créer la table pénalités
CREATE TABLE penalites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emprunt_id INT NOT NULL,
    montant DECIMAL(10,2) NOT NULL,
    motif VARCHAR(200),
    payee BOOLEAN DEFAULT FALSE,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (emprunt_id) REFERENCES emprunts(id)
);

-- Ajouter des données
INSERT INTO penalites (emprunt_id, montant, motif)
VALUES
    (1, 5.00, 'Retard de 5 jours'),
    (2, 3.00, 'Retard de 3 jours');

-- Vérifier
SELECT
    p.id,
    CONCAT(u.prenom, ' ', u.nom) AS utilisateur,
    l.titre,
    p.montant,
    p.motif,
    p.payee
FROM penalites p
JOIN emprunts e ON p.emprunt_id = e.id
JOIN utilisateurs u ON e.utilisateur_id = u.id
JOIN livres l ON e.livre_id = l.id;
```

### Exemple 3 : Créer un index
```sql
-- Créer un index sur la date de retour prévue
CREATE INDEX idx_date_retour ON emprunts(date_retour_prevue);

-- Voir tous les index de la table emprunts
SHOW INDEX FROM emprunts;
```

## 8. Requêtes d'analyse

### Taux d'occupation de la bibliothèque
```sql
SELECT
    SUM(nombre_exemplaires) AS total_exemplaires,
    SUM(nombre_disponibles) AS exemplaires_disponibles,
    SUM(nombre_exemplaires - nombre_disponibles) AS exemplaires_empruntes,
    ROUND((SUM(nombre_exemplaires - nombre_disponibles) / SUM(nombre_exemplaires)) * 100, 2) AS taux_occupation_pct
FROM livres;
```

### Activité par mois
```sql
SELECT
    DATE_FORMAT(date_emprunt, '%Y-%m') AS mois,
    COUNT(*) AS nombre_emprunts
FROM emprunts
GROUP BY DATE_FORMAT(date_emprunt, '%Y-%m')
ORDER BY mois DESC
LIMIT 12;
```

### Délai moyen de retour
```sql
SELECT
    AVG(DATEDIFF(date_retour_effective, date_emprunt)) AS delai_moyen_jours
FROM emprunts
WHERE statut = 'retourne';
```

## 9. Contraintes et intégrité

### Tenter d'insérer un livre sans auteur (doit échouer)
```sql
-- Cette requête doit échouer à cause de la contrainte FK
INSERT INTO livres (titre, auteur_id, categorie_id)
VALUES ('Test', 999, 1);
-- Erreur : Foreign key constraint fails
```

### Vérifier une contrainte UNIQUE
```sql
-- Cette requête doit échouer car l'ISBN existe déjà
INSERT INTO livres (isbn, titre, auteur_id, categorie_id)
VALUES ('978-2070360017', 'Test', 1, 1);
-- Erreur : Duplicate entry for key 'isbn'
```

## 10. Nettoyage après démonstration

### Supprimer les données de test
```sql
-- Supprimer la table pénalités si créée
DROP TABLE IF EXISTS penalites;

-- Supprimer la colonne editeur si ajoutée
ALTER TABLE livres DROP COLUMN IF EXISTS editeur;

-- Supprimer les emprunts de test
DELETE FROM emprunts WHERE commentaire = 'TEST';
```

---

## Conseils pour la démonstration

1. **Testez toutes les requêtes avant** la présentation
2. **Copiez-collez** depuis ce fichier pendant la démo (plus rapide)
3. **Expliquez chaque requête** avant de l'exécuter
4. **Montrez les résultats** et commentez-les
5. **Préparez un plan B** si une requête échoue

## Ordre suggéré pour la présentation

1. Statistiques (requête simple)
2. Jointures (requête moyenne)
3. Utilisation d'une vue (démontrer l'abstraction)
4. Démonstration d'un trigger (impressionnant !)
5. Procédure stockée (automatisation)
6. Modification de la BDD en direct (évolutivité)
