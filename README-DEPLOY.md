# Guide de Déploiement - BasiraPublishing

## Problème : Déploiement bloqué après changement de projet

Quand tu travailles sur plusieurs projets et que tu changes de l'un à l'autre, Vercel garde une configuration locale qui peut entrer en conflit.

## Solution Rapide

### Méthode 1 : Utiliser le script automatique
```bash
deploy.bat
```

### Méthode 2 : Étapes manuelles
```bash
# 1. Nettoyer la configuration Vercel locale
powershell -Command "if (Test-Path .vercel) { Remove-Item -Recurse -Force .vercel }"

# 2. Build
npm run build

# 3. Déployer
vercel --prod --yes
```

## Pourquoi ce problème arrive ?

- Le dossier `.vercel/` contient la configuration de liaison entre ton projet local et le projet Vercel
- Quand tu changes de projet, cette configuration pointe vers l'ancien projet
- Vercel refuse de déployer car il y a un conflit de permissions

## Solution Permanente

Ajoute `.vercel/` dans ton `.gitignore` (déjà fait) et supprime toujours ce dossier avant de déployer un nouveau projet ou après avoir switché de projet.

## Déploiements Automatiques

Les déploiements automatiques via GitHub fonctionnent normalement. Ce problème concerne uniquement les déploiements depuis la ligne de commande.

- Chaque push sur `main` → déploiement automatique ✅
- Déploiement manuel → nettoyer `.vercel/` d'abord ⚠️
