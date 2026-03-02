# Projet BTS SIO - Système de Gestion de Bibliothèque

Système complet de gestion de bibliothèque avec API REST, interface web et base de données MySQL.

## Installation rapide (recommandé)

### Prérequis
- **Docker Desktop** uniquement ! (https://www.docker.com/products/docker-desktop)

### Installation en 2 étapes

1. **Démarrer Docker Desktop** (attendez que l'icône soit verte)

2. **Double-cliquez sur `install.bat`** (Windows)

   OU en ligne de commande :
   ```bash
   docker-compose up -d
   ```

C'est tout ! L'application se lance automatiquement.

### Accès à l'application

- **Interface web** : http://localhost:8080
- **API** : http://localhost:3000
- **Adminer (MySQL)** : http://localhost:8081

Connexion Adminer :
- Serveur : `mysql`
- Utilisateur : `root`
- Mot de passe : `root`
- Base : `bibliotheque`

## Structure du Projet

```
bts-sio-bibliotheque/
├── backend/              # API REST (Node.js + Express)
├── frontend/             # Interface Web (HTML/CSS/JS)
├── database/             # Scripts SQL
├── docker-compose.yml    # Configuration Docker
├── install.bat           # Script d'installation Windows
├── INSTALLATION.md       # Guide complet d'installation
└── README.md
```

## Base de Données

### 7 Tables principales
1. **categories** - Catégories de livres
2. **auteurs** - Informations sur les auteurs
3. **livres** - Catalogue avec ISBN, résumé, etc.
4. **utilisateurs** - Étudiants, personnel, externes
5. **emprunts** - Suivi des emprunts avec dates et statuts
6. **reservations** - Réservations de livres
7. **avis** - Notes et commentaires (1-5 étoiles)

### Éléments avancés
- 2 **vues** : `v_livres_complets`, `v_emprunts_actifs`
- 3 **triggers** : Gestion automatique des disponibilités et retards
- 2 **procédures stockées** : `emprunter_livre()`, `retourner_livre()`
- **Index** sur colonnes fréquemment requêtées
- **Contraintes** : Foreign keys, UNIQUE, CHECK

## API Endpoints

### Livres
- `GET /api/livres` - Liste tous les livres avec auteurs et catégories
- `GET /api/livres/:id` - Détails d'un livre
- `POST /api/livres` - Créer un livre

### Emprunts
- `GET /api/emprunts` - Liste des emprunts
- `POST /api/emprunts` - Créer un emprunt
- `PUT /api/emprunts/:id/retour` - Retourner un livre

### Utilisateurs
- `GET /api/utilisateurs` - Liste des utilisateurs
- `GET /api/utilisateurs/:id/emprunts` - Emprunts d'un utilisateur

### Avis
- `GET /api/livres/:id/avis` - Avis sur un livre
- `POST /api/avis` - Ajouter un avis

## Exemples de Modifications DB pour la Démonstration

### Exemple 1 : Ajouter une table "penalites"

```sql
CREATE TABLE penalites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emprunt_id INT NOT NULL,
    montant DECIMAL(10,2) NOT NULL,
    motif VARCHAR(200),
    payee BOOLEAN DEFAULT FALSE,
    date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (emprunt_id) REFERENCES emprunts(id)
);
```

**Impact visible** : Ajouter un endpoint `/api/emprunts/:id/penalite` et afficher les pénalités dans l'interface.

### Exemple 2 : Modifier la table "livres"

```sql
ALTER TABLE livres
ADD COLUMN editeur VARCHAR(100),
ADD COLUMN nombre_pages INT,
ADD COLUMN langue VARCHAR(50) DEFAULT 'Français';
```

**Impact visible** : Ces nouvelles informations apparaîtront automatiquement dans la fiche détaillée du livre.

### Exemple 3 : Restructurer avec une table de liaison

```sql
-- Créer une relation many-to-many entre livres et auteurs
CREATE TABLE livre_auteur (
    livre_id INT NOT NULL,
    auteur_id INT NOT NULL,
    role VARCHAR(50) DEFAULT 'Auteur principal',
    PRIMARY KEY (livre_id, auteur_id),
    FOREIGN KEY (livre_id) REFERENCES livres(id),
    FOREIGN KEY (auteur_id) REFERENCES auteurs(id)
);

-- Migrer les données existantes
INSERT INTO livre_auteur (livre_id, auteur_id)
SELECT id, auteur_id FROM livres WHERE auteur_id IS NOT NULL;

-- Supprimer l'ancienne colonne
ALTER TABLE livres DROP FOREIGN KEY livres_ibfk_1;
ALTER TABLE livres DROP COLUMN auteur_id;
```

**Impact visible** : Un livre peut maintenant avoir plusieurs auteurs, affichés dans l'interface.

## Technologies Utilisées

- **Backend** : Node.js, Express, MySQL2
- **Frontend** : HTML5, CSS3, JavaScript (Vanilla)
- **Base de données** : MySQL 8

## Auteur

Projet créé pour l'épreuve BTS SIO blanc.
