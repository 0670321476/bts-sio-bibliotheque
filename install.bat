@echo off
echo ========================================
echo Installation - Bibliotheque BTS SIO
echo ========================================
echo.

REM Verification de Docker
echo [1/3] Verification de Docker...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERREUR: Docker n'est pas installe ou n'est pas demarre.
    echo.
    echo Veuillez :
    echo 1. Installer Docker Desktop depuis https://www.docker.com/products/docker-desktop
    echo 2. Demarrer Docker Desktop
    echo 3. Relancer ce script
    echo.
    pause
    exit /b 1
)
echo Docker est installe : OK
echo.

REM Arreter les conteneurs existants
echo [2/3] Arret des conteneurs existants...
docker-compose down >nul 2>&1
echo OK
echo.

REM Demarrer l'application
echo [3/3] Demarrage de l'application...
echo Cela peut prendre quelques minutes la premiere fois...
docker-compose up -d

echo.
echo ========================================
echo Installation terminee !
echo ========================================
echo.
echo L'application est accessible sur :
echo.
echo - Frontend     : http://localhost:8080
echo - API          : http://localhost:3000
echo - Adminer      : http://localhost:8081
echo.
echo Appuyez sur une touche pour ouvrir le frontend...
pause >nul

start http://localhost:8080

echo.
echo Pour arreter l'application, executez : docker-compose down
echo.
pause
