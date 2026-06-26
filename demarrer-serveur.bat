@echo off
cd /d "%~dp0server"
echo Demarrage du serveur de recettes...
echo Site accessible sur http://localhost:3001
echo (et depuis le reseau local sur http://192.168.1.116:3001)
echo.
echo Pour arreter le serveur : fermer cette fenetre ou Ctrl+C
echo.
npm start
pause
