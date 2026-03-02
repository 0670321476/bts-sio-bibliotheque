# Prompt pour générer le schéma de la base de données

Copiez ce prompt dans un outil comme ChatGPT, Claude, ou un générateur de diagrammes pour créer le schéma de votre base de données.

---

## Pour ChatGPT / Claude avec génération d'image :

Crée un schéma relationnel de base de données professionnel et épuré pour ce projet de bibliothèque.

**Style visuel :**
- Design minimaliste et technique
- Couleurs sobres : fond blanc, texte noir, bordures grises
- Pas de couleurs vives ou décoratives
- Style diagramme UML/ERD classique

**7 Tables à représenter :**

### 1. CATEGORIES
- id (PK, INT, AUTO_INCREMENT)
- nom (VARCHAR(100), UNIQUE, NOT NULL)
- description (TEXT)
- date_creation (DATETIME)

### 2. AUTEURS
- id (PK, INT, AUTO_INCREMENT)
- nom (VARCHAR(100), NOT NULL)
- prenom (VARCHAR(100), NOT NULL)
- biographie (TEXT)
- nationalite (VARCHAR(50))
- date_naissance (DATE)
- date_creation (DATETIME)

### 3. LIVRES
- id (PK, INT, AUTO_INCREMENT)
- isbn (VARCHAR(20), UNIQUE)
- titre (VARCHAR(200), NOT NULL)
- auteur_id (FK → AUTEURS.id)
- categorie_id (FK → CATEGORIES.id)
- annee_publication (SMALLINT)
- resume (TEXT)
- nombre_exemplaires (INT)
- nombre_disponibles (INT)
- image_url (VARCHAR(255))
- date_creation (DATETIME)

### 4. UTILISATEURS
- id (PK, INT, AUTO_INCREMENT)
- numero_carte (VARCHAR(20), UNIQUE, NOT NULL)
- nom (VARCHAR(100), NOT NULL)
- prenom (VARCHAR(100), NOT NULL)
- email (VARCHAR(150), UNIQUE, NOT NULL)
- telephone (VARCHAR(20))
- adresse (TEXT)
- type_utilisateur (ENUM: etudiant, personnel, externe)
- statut (ENUM: actif, suspendu, inactif)
- date_inscription (DATE)
- date_creation (DATETIME)

### 5. EMPRUNTS
- id (PK, INT, AUTO_INCREMENT)
- livre_id (FK → LIVRES.id)
- utilisateur_id (FK → UTILISATEURS.id)
- date_emprunt (DATE, NOT NULL)
- date_retour_prevue (DATE, NOT NULL)
- date_retour_effective (DATE, NULL)
- statut (ENUM: en_cours, retourne, en_retard)
- commentaire (TEXT)
- date_creation (DATETIME)

### 6. RESERVATIONS
- id (PK, INT, AUTO_INCREMENT)
- livre_id (FK → LIVRES.id)
- utilisateur_id (FK → UTILISATEURS.id)
- date_reservation (DATE, NOT NULL)
- statut (ENUM: en_attente, disponible, annulee, recuperee)
- date_expiration (DATE)
- date_creation (DATETIME)

### 7. AVIS
- id (PK, INT, AUTO_INCREMENT)
- livre_id (FK → LIVRES.id)
- utilisateur_id (FK → UTILISATEURS.id)
- note (INT, CHECK: 1-5)
- commentaire (TEXT)
- date_avis (DATE)
- date_creation (DATETIME)
- CONSTRAINT UNIQUE (livre_id, utilisateur_id)

**Relations à afficher clairement :**
- LIVRES.auteur_id → AUTEURS.id (Many-to-One)
- LIVRES.categorie_id → CATEGORIES.id (Many-to-One)
- EMPRUNTS.livre_id → LIVRES.id (Many-to-One)
- EMPRUNTS.utilisateur_id → UTILISATEURS.id (Many-to-One)
- RESERVATIONS.livre_id → LIVRES.id (Many-to-One)
- RESERVATIONS.utilisateur_id → UTILISATEURS.id (Many-to-One)
- AVIS.livre_id → LIVRES.id (Many-to-One)
- AVIS.utilisateur_id → UTILISATEURS.id (Many-to-One)

**Format du schéma :**
- Chaque table doit être représentée par un rectangle
- Nom de la table en gras en haut
- Liste des colonnes avec leur type
- Marquer clairement les PK (Primary Key) et FK (Foreign Key)
- Flèches allant des FK vers les PK correspondantes
- Cardinalités indiquées (1:N, N:1)
- Disposition logique : tables centrales (LIVRES, UTILISATEURS) au centre

Génère un schéma clair, professionnel, adapté pour une présentation BTS SIO.

---

## Alternative : Pour des outils de diagrammes (Draw.io, Lucidchart, dbdiagram.io)

Si vous utilisez **dbdiagram.io** (recommandé, simple et rapide), copiez ce code :

```dbml
// Schéma de base de données - Bibliothèque BTS SIO

Table categories {
  id int [pk, increment]
  nom varchar(100) [unique, not null]
  description text
  date_creation datetime [default: `CURRENT_TIMESTAMP`]
}

Table auteurs {
  id int [pk, increment]
  nom varchar(100) [not null]
  prenom varchar(100) [not null]
  biographie text
  nationalite varchar(50)
  date_naissance date
  date_creation datetime [default: `CURRENT_TIMESTAMP`]

  indexes {
    nom
  }
}

Table livres {
  id int [pk, increment]
  isbn varchar(20) [unique]
  titre varchar(200) [not null]
  auteur_id int [not null, ref: > auteurs.id]
  categorie_id int [not null, ref: > categories.id]
  annee_publication smallint
  resume text
  nombre_exemplaires int [default: 1]
  nombre_disponibles int [default: 1]
  image_url varchar(255)
  date_creation datetime [default: `CURRENT_TIMESTAMP`]

  indexes {
    titre
    isbn
  }
}

Table utilisateurs {
  id int [pk, increment]
  numero_carte varchar(20) [unique, not null]
  nom varchar(100) [not null]
  prenom varchar(100) [not null]
  email varchar(150) [unique, not null]
  telephone varchar(20)
  adresse text
  type_utilisateur varchar(20) [note: 'etudiant, personnel, externe']
  statut varchar(20) [note: 'actif, suspendu, inactif']
  date_inscription date
  date_creation datetime [default: `CURRENT_TIMESTAMP`]

  indexes {
    numero_carte
    email
  }
}

Table emprunts {
  id int [pk, increment]
  livre_id int [not null, ref: > livres.id]
  utilisateur_id int [not null, ref: > utilisateurs.id]
  date_emprunt date [not null]
  date_retour_prevue date [not null]
  date_retour_effective date
  statut varchar(20) [note: 'en_cours, retourne, en_retard']
  commentaire text
  date_creation datetime [default: `CURRENT_TIMESTAMP`]

  indexes {
    statut
    (date_emprunt, date_retour_prevue)
  }
}

Table reservations {
  id int [pk, increment]
  livre_id int [not null, ref: > livres.id]
  utilisateur_id int [not null, ref: > utilisateurs.id]
  date_reservation date [not null]
  statut varchar(20) [note: 'en_attente, disponible, annulee, recuperee']
  date_expiration date
  date_creation datetime [default: `CURRENT_TIMESTAMP`]

  indexes {
    statut
    date_reservation
  }
}

Table avis {
  id int [pk, increment]
  livre_id int [not null, ref: > livres.id]
  utilisateur_id int [not null, ref: > utilisateurs.id]
  note int [not null, note: 'CHECK: 1-5']
  commentaire text
  date_avis date
  date_creation datetime [default: `CURRENT_TIMESTAMP`]

  indexes {
    note
    (livre_id, utilisateur_id) [unique]
  }
}
```

**Instructions pour dbdiagram.io :**
1. Allez sur https://dbdiagram.io/home
2. Cliquez sur "Go to App"
3. Collez le code ci-dessus
4. Le schéma s'affiche automatiquement
5. Exportez en PNG ou PDF (bouton Export)

---

## Alternative : Pour Mermaid (dans Markdown ou GitHub)

```mermaid
erDiagram
    CATEGORIES ||--o{ LIVRES : "contient"
    AUTEURS ||--o{ LIVRES : "ecrit"
    LIVRES ||--o{ EMPRUNTS : "fait l'objet"
    LIVRES ||--o{ RESERVATIONS : "est reserve"
    LIVRES ||--o{ AVIS : "reçoit"
    UTILISATEURS ||--o{ EMPRUNTS : "effectue"
    UTILISATEURS ||--o{ RESERVATIONS : "effectue"
    UTILISATEURS ||--o{ AVIS : "redige"

    CATEGORIES {
        int id PK
        varchar nom UK
        text description
        datetime date_creation
    }

    AUTEURS {
        int id PK
        varchar nom
        varchar prenom
        text biographie
        varchar nationalite
        date date_naissance
        datetime date_creation
    }

    LIVRES {
        int id PK
        varchar isbn UK
        varchar titre
        int auteur_id FK
        int categorie_id FK
        smallint annee_publication
        text resume
        int nombre_exemplaires
        int nombre_disponibles
        varchar image_url
        datetime date_creation
    }

    UTILISATEURS {
        int id PK
        varchar numero_carte UK
        varchar nom
        varchar prenom
        varchar email UK
        varchar telephone
        text adresse
        enum type_utilisateur
        enum statut
        date date_inscription
        datetime date_creation
    }

    EMPRUNTS {
        int id PK
        int livre_id FK
        int utilisateur_id FK
        date date_emprunt
        date date_retour_prevue
        date date_retour_effective
        enum statut
        text commentaire
        datetime date_creation
    }

    RESERVATIONS {
        int id PK
        int livre_id FK
        int utilisateur_id FK
        date date_reservation
        enum statut
        date date_expiration
        datetime date_creation
    }

    AVIS {
        int id PK
        int livre_id FK
        int utilisateur_id FK
        int note
        text commentaire
        date date_avis
        datetime date_creation
    }
```

---

## Recommandation :

**Pour la présentation, utilisez dbdiagram.io** - c'est le plus rapide et professionnel.

1. Copiez le code DBML ci-dessus
2. Collez sur https://dbdiagram.io
3. Exportez en PNG haute résolution
4. Intégrez dans votre présentation Gamma
