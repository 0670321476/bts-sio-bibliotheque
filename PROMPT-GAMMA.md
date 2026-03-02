# Prompt pour Gamma - Présentation BTS SIO

Copiez-collez ce prompt dans Gamma (https://gamma.app) pour générer votre présentation :

---

Crée une présentation professionnelle pour un projet BTS SIO avec le contenu suivant :

**Titre de la présentation :** Système de Gestion de Bibliothèque - Projet BTS SIO

**Ton et style :**
- Design minimaliste et professionnel
- Palette de couleurs sobres : noir, gris, blanc avec touches de bleu discret
- Typographie claire et lisible
- Éviter les éléments décoratifs excessifs
- Style technique et épuré

**Structure de la présentation (15-20 slides) :**

## Slide 1 : Page de titre
- Titre : "Système de Gestion de Bibliothèque"
- Sous-titre : "Projet BTS SIO - Épreuve E4"
- Nom de l'étudiant
- Date

## Slide 2 : Contexte du projet
- Problématique : Besoin d'un système informatisé pour gérer une bibliothèque
- Objectifs :
  - Centraliser les données des livres et utilisateurs
  - Automatiser la gestion des emprunts
  - Fournir des statistiques en temps réel
  - Faciliter la recherche de livres

## Slide 3 : Architecture technique
- Titre : "Architecture 3-tiers"
- Schéma avec 3 couches :
  1. **Présentation** : Interface web (HTML/CSS/JavaScript)
  2. **Logique métier** : API REST (Node.js + Express)
  3. **Données** : Base de données MySQL 8
- Technologies : Docker pour le déploiement

## Slide 4 : Base de données - Vue d'ensemble
- Titre : "Base de données relationnelle - 7 tables"
- Liste numérotée des tables avec descriptions courtes :
  1. categories - Classification des ouvrages
  2. auteurs - Informations sur les auteurs
  3. livres - Catalogue complet avec ISBN
  4. utilisateurs - Étudiants, personnel, externes
  5. emprunts - Suivi des prêts et retours
  6. reservations - Gestion des réservations
  7. avis - Notes et commentaires (1-5 étoiles)

## Slide 5 : Schéma relationnel
- Titre : "Relations entre les tables"
- Diagramme montrant :
  - Livres ← auteurs (Many-to-One)
  - Livres ← categories (Many-to-One)
  - Emprunts ← livres et utilisateurs (Many-to-One)
  - Reservations ← livres et utilisateurs (Many-to-One)
  - Avis ← livres et utilisateurs (Many-to-One)
- Préciser les clés primaires et étrangères

## Slide 6 : Table LIVRES - Détails
- Titre : "Table principale : LIVRES"
- Colonnes principales :
  - id (PK)
  - isbn (UNIQUE)
  - titre
  - auteur_id (FK)
  - categorie_id (FK)
  - annee_publication
  - nombre_exemplaires / nombre_disponibles
  - resume, image_url
- Contraintes : NOT NULL, UNIQUE, Foreign Keys

## Slide 7 : Table EMPRUNTS - Gestion des prêts
- Titre : "Gestion des emprunts"
- Colonnes :
  - id, livre_id (FK), utilisateur_id (FK)
  - date_emprunt, date_retour_prevue, date_retour_effective
  - statut : ENUM('en_cours', 'retourne', 'en_retard')
- Business rules :
  - Mise à jour automatique des disponibilités
  - Détection automatique des retards

## Slide 8 : Éléments avancés SQL
- Titre : "Fonctionnalités avancées"
- 3 colonnes :

  **Vues (2)**
  - v_livres_complets : Jointure livres + auteurs + catégories + notes moyennes
  - v_emprunts_actifs : Emprunts en cours avec calcul des jours de retard

  **Triggers (3)**
  - Décrémentation automatique lors d'un emprunt
  - Incrémentation automatique lors d'un retour
  - Marquage automatique des emprunts en retard

  **Procédures stockées (2)**
  - emprunter_livre() : Vérification et création d'emprunt
  - retourner_livre() : Mise à jour du statut de retour

## Slide 9 : Index et optimisation
- Titre : "Optimisation des performances"
- Index créés :
  - idx_titre sur livres(titre)
  - idx_isbn sur livres(isbn)
  - idx_nom sur auteurs(nom)
  - idx_numero_carte sur utilisateurs(numero_carte)
  - idx_statut sur emprunts(statut)
  - idx_dates sur emprunts(date_emprunt, date_retour_prevue)
- Justification : Amélioration des requêtes de recherche et de filtrage

## Slide 10 : API REST - Architecture
- Titre : "API REST avec Node.js"
- Framework : Express.js
- Caractéristiques :
  - Architecture RESTful
  - Format JSON
  - Gestion CORS
  - Pool de connexions MySQL
  - Middleware de logging
- Port : 3000

## Slide 11 : Endpoints API
- Titre : "Endpoints principaux"
- Tableau des routes :

| Méthode | Endpoint | Description |
|---------|----------|-------------|
| GET | /api/livres | Liste tous les livres |
| GET | /api/livres/:id | Détails d'un livre |
| POST | /api/livres | Créer un livre |
| GET | /api/emprunts | Liste des emprunts |
| POST | /api/emprunts | Créer un emprunt |
| PUT | /api/emprunts/:id/retour | Retourner un livre |
| GET | /api/utilisateurs | Liste des utilisateurs |
| POST | /api/avis | Ajouter un avis |

## Slide 12 : Interface utilisateur
- Titre : "Interface web moderne"
- Technologies : HTML5, CSS3, JavaScript vanilla
- Fonctionnalités :
  - Dashboard avec statistiques temps réel
  - Catalogue avec filtres et recherche
  - Gestion des emprunts et retours
  - Système d'avis et de notation
  - Design responsive
- Design : Minimaliste, professionnel, sans emojis

## Slide 13 : Captures d'écran
- Titre : "Aperçu de l'interface"
- 3-4 captures d'écran montrant :
  - Page d'accueil avec statistiques
  - Catalogue des livres avec filtres
  - Liste des emprunts
  - Interface Adminer (gestion BDD)

## Slide 14 : Déploiement avec Docker
- Titre : "Conteneurisation et déploiement"
- Architecture Docker :
  - Container MySQL : Base de données
  - Container Backend : API Node.js
  - Container Frontend : Serveur Nginx
  - Container Adminer : Interface d'administration
- Avantages :
  - Installation simplifiée
  - Isolation des services
  - Portabilité garantie
  - Gestion des dépendances automatique

## Slide 15 : Démonstration - Trigger en action
- Titre : "Exemple : Trigger de gestion des stocks"
- Code SQL :
```sql
-- Avant emprunt
SELECT nombre_disponibles FROM livres WHERE id = 1;
-- Résultat : 3

-- Création d'un emprunt
INSERT INTO emprunts (livre_id, utilisateur_id, date_retour_prevue)
VALUES (1, 1, DATE_ADD(CURRENT_DATE, INTERVAL 14 DAY));

-- Après emprunt (automatique via trigger)
SELECT nombre_disponibles FROM livres WHERE id = 1;
-- Résultat : 2
```
- Le trigger décrémente automatiquement

## Slide 16 : Exemple de modification BDD
- Titre : "Évolutivité : Ajout de fonctionnalités"
- Exemple : Système de pénalités
```sql
CREATE TABLE penalites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emprunt_id INT NOT NULL,
    montant DECIMAL(10,2) NOT NULL,
    motif VARCHAR(200),
    payee BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (emprunt_id) REFERENCES emprunts(id)
);
```
- Impact : Nouvelle fonctionnalité ajoutée sans modifier le code existant

## Slide 17 : Requête complexe - Vue
- Titre : "Exemple de vue : Livres complets"
- Code SQL :
```sql
CREATE VIEW v_livres_complets AS
SELECT
    l.titre,
    CONCAT(a.prenom, ' ', a.nom) AS auteur,
    c.nom AS categorie,
    COALESCE(AVG(av.note), 0) AS note_moyenne,
    COUNT(DISTINCT av.id) AS nombre_avis
FROM livres l
JOIN auteurs a ON l.auteur_id = a.id
JOIN categories c ON l.categorie_id = c.id
LEFT JOIN avis av ON l.id = av.livre_id
GROUP BY l.id;
```
- Utilité : Simplification des requêtes complexes

## Slide 18 : Points forts du projet
- Titre : "Atouts techniques"
- Liste à puces :
  - ✓ Architecture modulaire et maintenable
  - ✓ Intégrité des données garantie (contraintes SQL)
  - ✓ Automatisation via triggers et procédures
  - ✓ Performance optimisée (index, pool de connexions)
  - ✓ Déploiement simplifié avec Docker
  - ✓ Interface intuitive et responsive
  - ✓ Code documenté et versionné

## Slide 19 : Technologies maîtrisées
- Titre : "Stack technologique"
- 3 colonnes :

**Backend**
- Node.js
- Express.js
- MySQL2
- dotenv

**Frontend**
- HTML5
- CSS3
- JavaScript ES6+
- Fetch API

**DevOps**
- Docker
- Docker Compose
- Git
- Adminer

## Slide 20 : Conclusion et perspectives
- Titre : "Conclusion"
- Résumé :
  - Système complet et fonctionnel
  - Démontre la maîtrise de la stack complète
  - Architecture évolutive et maintenable
- Perspectives d'évolution :
  - Système d'authentification
  - Notifications par email
  - Export de rapports PDF
  - Application mobile
  - Système de recommandations

## Slide 21 : Merci
- "Merci pour votre attention"
- "Questions ?"
- Informations de contact

---

**Instructions supplémentaires pour Gamma :**
- Utilise une palette de couleurs professionnelle : gris foncé (#1a1a1a), gris moyen (#4a4a4a), gris clair (#6b7280), avec du bleu sobre (#0066cc) pour les accents
- Évite les illustrations cartoon ou colorées
- Privilégie les schémas techniques simples et clairs
- Utilise des tableaux pour présenter les données structurées
- Intègre des blocs de code avec coloration syntaxique pour SQL
- Garde un design épuré, sans emojis
- Utilise des listes à puces concises
- Ajoute des icônes minimalistes si nécessaire (base de données, serveur, navigateur)
