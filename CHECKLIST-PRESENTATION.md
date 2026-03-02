# Checklist Présentation BTS SIO

## Préparation avant la présentation

### 1 semaine avant
- [ ] Tester l'installation complète sur un autre PC
- [ ] Préparer une clé USB avec le projet complet
- [ ] Créer l'export offline : `export-for-presentation.bat`
- [ ] Vérifier que le fichier `bibliotheque-images.tar` est créé

### La veille
- [ ] Vérifier que Docker Desktop est à jour
- [ ] Tester une dernière fois l'installation
- [ ] Préparer des notes sur les requêtes SQL à démontrer
- [ ] Vérifier la clé USB (2 copies recommandées)

### Le jour J - 30 min avant

#### Vérifications matériel
- [ ] PC portable branché sur secteur
- [ ] Connexion HDMI/VGA au projecteur testée
- [ ] Souris externe (recommandé)
- [ ] Clé USB avec le projet accessible

#### Installation sur le PC de présentation

1. **Installer Docker Desktop**
   - [ ] Télécharger depuis https://www.docker.com/products/docker-desktop
   - [ ] Installer et redémarrer si nécessaire
   - [ ] Lancer Docker Desktop
   - [ ] Attendre que l'icône soit verte (2-3 min)

2. **Copier le projet**
   - [ ] Copier le dossier depuis la clé USB vers `C:\bts-presentation`
   - [ ] Ouvrir PowerShell dans ce dossier

3. **Lancer l'application**
   - [ ] Double-cliquer sur `install.bat`
   - OU exécuter : `docker-compose up -d`
   - [ ] Attendre 2-3 minutes

4. **Vérifier que tout fonctionne**
   - [ ] http://localhost:8080 - Frontend accessible
   - [ ] http://localhost:3000/api/health - API répond
   - [ ] http://localhost:8081 - Adminer accessible
   - [ ] Se connecter à Adminer (root/root/bibliotheque)

5. **Préparer le navigateur**
   - [ ] Ouvrir 4 onglets :
     1. Frontend : http://localhost:8080
     2. API : http://localhost:3000
     3. Adminer : http://localhost:8081 (déjà connecté)
     4. Documentation : INSTALLATION.md

6. **Terminal MySQL prêt** (optionnel)
   ```bash
   docker exec -it bibliotheque-mysql mysql -u root -proot bibliotheque
   ```

## Déroulé de la présentation

### Introduction (2 min)
- [ ] Présenter le projet et ses objectifs
- [ ] Expliquer l'architecture (Backend, Frontend, BDD)
- [ ] Montrer le diagramme ou schéma

### Démonstration BDD (7 min)

#### Dans Adminer
- [ ] Montrer les 7 tables (structure)
- [ ] Afficher quelques données
- [ ] Montrer les vues : `v_livres_complets`, `v_emprunts_actifs`

#### Requêtes SQL préparées
```sql
-- Vue d'ensemble
SELECT COUNT(*) FROM livres;
SELECT COUNT(*) FROM utilisateurs;
SELECT COUNT(*) FROM emprunts WHERE statut = 'en_cours';

-- Jointure complexe
SELECT l.titre, CONCAT(a.prenom, ' ', a.nom) AS auteur,
       c.nom AS categorie, l.nombre_disponibles
FROM livres l
JOIN auteurs a ON l.auteur_id = a.id
JOIN categories c ON l.categorie_id = c.id
LIMIT 5;

-- Utiliser une vue
SELECT * FROM v_emprunts_actifs WHERE jours_retard > 0;
```

#### Démonstration d'un trigger
- [ ] Vérifier disponibilité avant : `SELECT nombre_disponibles FROM livres WHERE id = 1;`
- [ ] Créer un emprunt
- [ ] Vérifier disponibilité après (automatiquement décrémenté)

#### Procédure stockée
```sql
CALL emprunter_livre(2, 1, 14);
```

### Démonstration Interface (5 min)
- [ ] Page d'accueil : statistiques en temps réel
- [ ] Catalogue : filtres et recherche
- [ ] Créer un emprunt
- [ ] Retourner un livre
- [ ] Montrer les avis sur un livre

### Démonstration API (3 min)
- [ ] GET /api/livres - Liste des livres
- [ ] GET /api/livres/1 - Détail d'un livre
- [ ] GET /api/emprunts - Liste des emprunts
- [ ] Montrer le format JSON retourné

### Modification de la BDD en direct (5 min)

#### Option 1 : Ajouter une colonne
```sql
ALTER TABLE livres
ADD COLUMN editeur VARCHAR(100);

UPDATE livres SET editeur = 'Gallimard' WHERE id = 1;
```
- [ ] Redémarrer le backend : `docker-compose restart backend`
- [ ] Montrer le changement dans l'interface

#### Option 2 : Créer une table
```sql
CREATE TABLE penalites (
    id INT PRIMARY KEY AUTO_INCREMENT,
    emprunt_id INT NOT NULL,
    montant DECIMAL(10,2) NOT NULL,
    motif VARCHAR(200),
    payee BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (emprunt_id) REFERENCES emprunts(id)
);

INSERT INTO penalites (emprunt_id, montant, motif)
VALUES (1, 5.00, 'Retard de 5 jours');
```

### Conclusion (3 min)
- [ ] Récapituler les technologies utilisées
- [ ] Mentionner Docker pour le déploiement
- [ ] Ouvrir aux questions

## Plan B - En cas de problème

### Si Docker ne fonctionne pas
- [ ] Avoir des captures d'écran de l'application
- [ ] Avoir une vidéo de démo enregistrée

### Si l'application ne démarre pas
- [ ] `docker-compose down -v`
- [ ] `docker-compose up -d --build`
- [ ] Vérifier les logs : `docker-compose logs`

### Si Internet ne fonctionne pas
- [ ] Utiliser l'export offline (bibliotheque-images.tar)
- [ ] `docker load -i bibliotheque-images.tar`
- [ ] `docker-compose up -d`

## Commandes utiles

```bash
# Statut des conteneurs
docker-compose ps

# Logs en direct
docker-compose logs -f

# Redémarrer un service
docker-compose restart backend

# Arrêter tout
docker-compose down

# Tout réinitialiser
docker-compose down -v
docker-compose up -d --build
```

## Contacts d'urgence
- Documentation Docker : https://docs.docker.com
- Votre téléphone avec version de secours

## Après la présentation
- [ ] Arrêter l'application : `docker-compose down`
- [ ] Sauvegarder les notes/feedback
- [ ] Nettoyer le PC de présentation
