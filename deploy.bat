@echo off
echo Nettoyage de la configuration Vercel locale...
if exist .vercel rmdir /s /q .vercel

echo Build du projet...
call npm run build

echo Deploiement sur Vercel...
call vercel --prod --yes

echo Deploiement termine!
