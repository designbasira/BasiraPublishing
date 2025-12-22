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

---

## 🆕 Nouvelles Fonctionnalités (Version 2.1.0)

### Calendrier Unifié

Après déploiement, les utilisateurs auront accès à :

1. **Navigation** : Nouveau bouton "Calendrier" dans le menu latéral
2. **URL** : `/calendrier` - Accessible depuis le dashboard
3. **Fonctionnalités** :
   - Vue calendrier de toutes les publications planifiées
   - Création de posts récurrents (quotidien, hebdomadaire, mensuel)
   - Sélection de timezone pour publications internationales (47 zones disponibles)
   - Statistiques de planification en temps réel

### Migration Base de Données

⚠️ **Important** : La migration 032 doit être appliquée avant le déploiement.

```bash
npm run db:status  # Vérifier les migrations en attente
npm run db:migrate # Appliquer migration 032
```

Si la migration échoue, exécuter manuellement via Supabase Dashboard :
```
https://supabase.com/dashboard/project/cyyahmwjvfnyqjbekaom/sql/new
```

Copier le contenu de `supabase/migrations/032_add_recurrence_support.sql`

### Vérifications Post-Déploiement

Après le déploiement, vérifier que :

1. ✅ Le menu "Calendrier" apparaît dans le dashboard
2. ✅ La page `/calendrier` charge correctement
3. ✅ L'onglet "Analytics" affiche les statistiques
4. ✅ La création de posts récurrents fonctionne dans `/creer`
5. ✅ Le sélecteur de timezone apparaît lors de la planification

### En cas de problème

Si le calendrier ne fonctionne pas :

1. Vérifier que la migration 032 est appliquée dans Supabase
2. Vérifier les logs Vercel pour les erreurs de build
3. Vérifier que les variables d'environnement sont configurées
4. Vider le cache du navigateur (Ctrl+Shift+R)
