@echo off
echo ========================================
echo Export pour presentation OFFLINE
echo ========================================
echo.

echo Ce script va creer une sauvegarde complete
echo pour installer l'application sans Internet.
echo.
pause

REM Verification de Docker
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Docker n'est pas installe.
    pause
    exit /b 1
)

echo [1/2] Construction des images...
docker-compose build

echo.
echo [2/2] Export des images Docker...
docker save -o bibliotheque-images.tar mysql:8.0 nginx:alpine adminer:latest bts-sio-bibliotheque-backend

echo.
echo ========================================
echo Export termine !
echo ========================================
echo.
echo Fichier cree : bibliotheque-images.tar
echo Taille :
dir bibliotheque-images.tar | find "bibliotheque-images.tar"
echo.
echo Pour installer sur un autre PC SANS Internet :
echo.
echo 1. Copiez tout le dossier sur cle USB
echo 2. Sur le PC cible, installez Docker Desktop
echo 3. Chargez les images : docker load -i bibliotheque-images.tar
echo 4. Lancez : docker-compose up -d
echo.
pause
