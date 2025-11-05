# 🎉 Instagram OAuth - Configuration Terminée !

## ✅ Ce qui est déjà configuré

Vos credentials Instagram sont maintenant dans le fichier `.env` :

- **Client ID** : `1592203855479591`
- **Client Secret** : `2a652f02796d27edb08556382b7fba61`
- **URL de l'app** : `http://localhost:3000`

---

## 🚀 Prochaines Étapes sur Meta Developer

### Étape 1 : Configurer la connexion professionnelle Instagram

Sur la page Meta que vous avez ouverte :

1. **Descendez** à la section **"3. Configurez la connexion professionnelle Instagram"**
2. **Cliquez** sur le bouton bleu **"Configurer"**
3. **Suivez les instructions** pour :
   - Lier votre compte Instagram Business
   - Autoriser l'application à accéder aux données
   - Accepter les permissions

### Étape 2 : Ajouter un testeur Instagram

1. Dans le menu de gauche, cliquez sur **"Rôles dans l'application"**
2. Sélectionnez **"Rôles"** ou **"Testeurs"**
3. Ajoutez votre compte Instagram comme testeur
4. Acceptez l'invitation sur Instagram

---

## ⚠️ IMPORTANT : Les Webhooks

**Ignorez l'erreur de webhook pour le moment !**

L'erreur que vous voyez :
> "Impossible de valider l'URL de rappel ou le jeton de validation"

C'est **NORMAL** car :
- `http://localhost:3000` n'est pas accessible depuis Internet
- Les webhooks ne sont **PAS nécessaires** pour l'authentification OAuth
- Ils servent uniquement à recevoir des notifications en temps réel

**Vous pourrez configurer les webhooks plus tard en production avec une vraie URL publique.**

---

## 🖥️ Tester la Connexion Instagram

### 1. Redémarrer le serveur

Si le serveur tourne encore, arrêtez-le et relancez-le :

```bash
# Arrêter (Ctrl+C)
# Puis relancer :
npm run dev
```

### 2. Ouvrir l'application

Ouvrez votre navigateur sur : `http://localhost:3001` (ou le port affiché dans le terminal)

### 3. Aller sur la page "Comptes"

Dans le menu de gauche, cliquez sur **"Comptes"**

### 4. Cliquer sur "Connecter" pour Instagram

Vous devriez être redirigé vers Facebook/Instagram pour autoriser l'application.

### 5. Autoriser l'application

Sur la page Facebook/Instagram :
- Sélectionnez le compte Instagram à connecter
- Acceptez les permissions demandées
- Vous serez redirigé vers votre application

### 6. Vérifier la connexion

Après redirection, vous devriez voir :
- ✅ Le compte Instagram affiché comme "Connecté"
- Le nom d'utilisateur Instagram
- Le nombre d'abonnés (si accessible)

---

## 🔍 Si ça ne marche pas

### Vérification 1 : Compte Instagram Business

Votre compte Instagram doit être :
- ✅ Un compte **Business** ou **Creator** (pas personnel)
- ✅ Lié à une **Page Facebook**

**Pour convertir votre compte :**
1. Ouvrez Instagram
2. Paramètres → Compte
3. Passer à un compte professionnel
4. Choisissez "Créateur" ou "Entreprise"
5. Liez-le à une Page Facebook (créez-en une si nécessaire)

### Vérification 2 : Application en Mode Développement

L'application Meta doit être en mode **"Développement"** avec des testeurs ajoutés.

### Vérification 3 : URLs de Redirection

Dans les paramètres de l'app Meta, vérifiez que cette URL est bien configurée :
- `http://localhost:3000/auth/callback/instagram`

---

## 🐛 Déboguer

### Erreurs possibles et solutions

#### Erreur : "Configuration OAuth manquante"
**Solution :** Vérifiez que le `.env` contient bien les credentials et redémarrez le serveur.

#### Erreur : "Invalid redirect URI"
**Solution :** Vérifiez que l'URL `http://localhost:3000/auth/callback/instagram` est bien dans les paramètres Meta.

#### Erreur : "Account not eligible"
**Solution :** Convertissez votre compte en Business et liez-le à une Page Facebook.

#### La page se charge indéfiniment
**Solution :** Ouvrez la console du navigateur (F12) et vérifiez les erreurs.

---

## 📊 Logs à Vérifier

### Dans le navigateur (Console)
Ouvrez la console (F12) et cherchez :
- `Initiating OAuth for instagram` → Bon signe
- Erreurs rouges → Notez le message

### Dans le terminal (Serveur)
Vérifiez les logs du serveur Vite pour voir les requêtes.

---

## 🎯 Checklist Finale

Avant de tester, assurez-vous :

- ✅ Fichier `.env` mis à jour avec credentials Instagram
- ✅ Serveur redémarré (`npm run dev`)
- ✅ Compte Instagram converti en Business
- ✅ Compte Instagram lié à une Page Facebook
- ✅ URL de redirection configurée sur Meta
- ✅ Section 3 "Configurer la connexion professionnelle" complétée sur Meta
- ✅ Compte ajouté comme testeur sur Meta

---

## 🔐 Sécurité

### Ne partagez JAMAIS :
- ❌ Votre Client Secret (`2a652f02796d27edb08556382b7fba61`)
- ❌ Votre Supabase Anon Key
- ❌ Votre fichier `.env`

### Le fichier `.env` est déjà dans `.gitignore`
Vérifiez que `.env` ne sera jamais commité sur Git.

---

## 📞 Besoin d'aide ?

Si vous rencontrez un problème :

1. **Vérifiez la console du navigateur** (F12)
2. **Vérifiez les logs du serveur** (terminal)
3. **Vérifiez que vous avez suivi toutes les étapes** de cette checklist
4. **Notez le message d'erreur exact** pour diagnostiquer

---

## 🚀 Prochaines Étapes (Après Test Réussi)

Une fois que la connexion Instagram fonctionne :

1. **Implémenter la publication de contenu** sur Instagram
2. **Configurer les autres plateformes** (TikTok, YouTube, Twitter)
3. **Déployer en production** sur Vercel
4. **Configurer les webhooks** avec une URL publique
5. **Activer le mode Live** sur l'app Meta

---

## 🎉 Félicitations !

Vous avez configuré l'authentification OAuth pour Instagram !

Votre application peut maintenant :
- ✅ Connecter des comptes Instagram
- ✅ Stocker les tokens dans Supabase
- ✅ Récupérer les informations du profil
- ✅ (Bientôt) Publier du contenu sur Instagram

**Bon test ! 🚀**
