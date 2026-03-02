# Guide d'installation - Bibliothèque BTS SIO

Ce guide vous explique comment installer et lancer l'application sur n'importe quel PC pour votre présentation.

## Prérequis

Vous aurez besoin d'installer :

1. **Git** (pour cloner le projet)
2. **Docker Desktop** (contient tout le nécessaire : Node.js, MySQL, etc.)

C'est tout ! Docker s'occupe du reste.

## Installation étape par étape

### 1. Installer Docker Desktop

1. Téléchargez Docker Desktop depuis : https://www.docker.com/products/docker-desktop
2. Installez Docker Desktop
3. Lancez Docker Desktop et attendez qu'il soit complètement démarré (l'icône devient verte)
4. Vérifiez l'installation en ouvrant un terminal et tapant :
   ```bash
   docker --version
   ```

### 2. Installer Git (si pas déjà installé)

1. Téléchargez Git depuis : https://git-scm.com/downloads
2. Installez avec les options par défaut
3. Vérifiez l'installation :
   ```bash
   git --version
   ```

### 3. Récupérer le projet

**Option A : Avec Git**
```bash
git clone https://github.com/votre-username/bts-sio-bibliotheque.git
cd bts-sio-bibliotheque
```

**Option B : Sans Git (avec une clé USB)**
1. Copiez le dossier `bts-sio-bibliotheque` sur votre clé USB
2. Sur le PC de présentation, copiez le dossier depuis la clé USB
3. Ouvrez un terminal dans ce dossier

### 4. Lancer l'application

Dans le dossier du projet, exécutez :

```bash
docker-compose up -d
```

Attendez quelques minutes (première fois uniquement) que Docker télécharge et démarre tout.

### 5. Vérifier que tout fonctionne

Ouvrez votre navigateur et accédez à :

- **Frontend** : http://localhost:8080
- **API** : http://localhost:3000
- **Adminer** (MySQL)** : http://localhost:8081

## Commandes utiles pour la présentation

### Démarrer l'application
```bash
docker-compose up -d
```

### Arrêter l'application
```bash
docker-compose down
```

### Voir les logs en direct
```bash
docker-compose logs -f
```

### Redémarrer un service
```bash
docker-compose restart backend
```

### Voir l'état des conteneurs
```bash
docker-compose ps
```

## Accès à la base de données

### Via Adminer (Interface web)
- URL : http://localhost:8081
- Système : MySQL
- Serveur : `mysql`
- Utilisateur : `root`
- Mot de passe : `root`
- Base : `bibliotheque`

### Via MySQL en ligne de commande
```bash
docker exec -it bibliotheque-mysql mysql -u root -proot bibliotheque
```

## Structure des ports

| Service | Port | URL |
|---------|------|-----|
| Frontend | 8080 | http://localhost:8080 |
| API Backend | 3000 | http://localhost:3000 |
| Adminer | 8081 | http://localhost:8081 |
| MySQL | 3306 | localhost:3306 |

## Résolution de problèmes

### Docker Desktop ne démarre pas
- Redémarrez votre ordinateur
- Vérifiez que la virtualisation est activée dans le BIOS

### Les ports sont déjà utilisés
Si un port (8080, 3000, 8081) est déjà utilisé, modifiez le fichier `docker-compose.yml` :
```yaml
ports:
  - "9090:80"  # Au lieu de 8080:80
```

### L'application ne se lance pas
1. Vérifiez que Docker Desktop est démarré
2. Exécutez : `docker-compose down` puis `docker-compose up -d`
3. Vérifiez les logs : `docker-compose logs`

### Réinitialiser complètement
```bash
docker-compose down -v
docker-compose up -d --build
```

## Checklist avant la présentation

- [ ] Docker Desktop installé et démarré
- [ ] Projet copié sur le PC
- [ ] Application démarrée (`docker-compose up -d`)
- [ ] Frontend accessible (http://localhost:8080)
- [ ] API accessible (http://localhost:3000/api/health)
- [ ] Adminer accessible (http://localhost:8081)
- [ ] Navigateur prêt avec les onglets ouverts

## Démo rapide des fonctionnalités

### 1. Interface utilisateur (http://localhost:8080)
- Vue d'ensemble avec statistiques
- Catalogue des livres avec filtres
- Gestion des emprunts
- Liste des utilisateurs

### 2. Base de données (http://localhost:8081)
- Connectez-vous à Adminer
- Montrez les 7 tables
- Exécutez une requête SQL
- Démontrez un trigger

### 3. API (http://localhost:3000)
Endpoints à tester dans le navigateur :
- `http://localhost:3000/api/health`
- `http://localhost:3000/api/livres`
- `http://localhost:3000/api/emprunts`

## Sauvegarde pour présentation offline

Si vous n'avez pas Internet le jour de la présentation :

1. **Sauvegarder les images Docker**
   ```bash
   docker save -o bibliotheque-images.tar \
     mysql:8.0 \
     nginx:alpine \
     adminer:latest \
     bts-sio-bibliotheque-backend
   ```

2. **Sur le PC de présentation, charger les images**
   ```bash
   docker load -i bibliotheque-images.tar
   ```

3. **Lancer normalement**
   ```bash
   docker-compose up -d
   ```

## Contact et support

Pour toute question, consultez la documentation Docker :
- https://docs.docker.com/
- https://docs.docker.com/compose/
