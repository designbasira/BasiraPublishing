# Guide : Soumettre la Vérification OAuth Google

> Guide pas à pas pour soumettre votre application à la vérification Google OAuth

---

## Étape 1 : Préparer les informations nécessaires

Avant de commencer, assurez-vous d'avoir :

✅ **Vidéo de démonstration** : https://youtu.be/SItggjiHGwE
✅ **Domaine vérifié** : basirapublishing.com
✅ **URL du site** : https://basirapublishing.com
✅ **Email de contact** : Votre email professionnel

---

## Étape 2 : Accéder à la page de vérification OAuth

Vous êtes déjà sur la bonne page ! Vous voyez "Présentation d'OAuth" dans Google Cloud Console.

---

## Étape 3 : Aller dans l'écran de consentement OAuth

1. Dans le menu de gauche, cliquez sur **"Présentation"** (vous y êtes déjà)
2. Cherchez un bouton ou lien pour **"Soumettre pour vérification"** ou **"Submit for verification"**

**OU**

1. Cliquez sur **"Paramètres"** dans le menu de gauche
2. Cherchez **"OAuth consent screen"** ou **"Écran de consentement OAuth"**

---

## Étape 4 : Trouver le bouton de soumission

Sur la page de l'écran de consentement OAuth, vous devriez voir :

- Un statut actuel (probablement "Testing" ou "En test")
- Un bouton **"SUBMIT FOR VERIFICATION"** ou **"SOUMETTRE POUR VÉRIFICATION"**

**Cliquez sur ce bouton.**

---

## Étape 5 : Remplir le formulaire de vérification

Google va vous demander plusieurs informations :

### 5.1 Informations sur l'application

**Application name** : `BasiraPublishing`

**Application homepage** : `https://basirapublishing.com`

**Application privacy policy** :
- Si vous en avez une : URL de votre politique de confidentialité
- Sinon : Créez-en une rapidement (voir section ci-dessous)

**Application terms of service** (optionnel) :
- URL de vos conditions d'utilisation si vous en avez

### 5.2 Authorized domains

Vérifiez que ces domaines sont listés :
- `basirapublishing.com`
- `vercel.app` (si vous utilisez des URLs Vercel)

### 5.3 Scopes (Permissions demandées)

Listez les scopes que vous utilisez :
```
https://www.googleapis.com/auth/youtube.readonly
https://www.googleapis.com/auth/youtube.upload
https://www.googleapis.com/auth/youtube.force-ssl
```

**Justification pour chaque scope** :
- **youtube.readonly** : "Allow users to view their YouTube channel information and video analytics"
- **youtube.upload** : "Enable users to schedule and upload videos to their YouTube channels"
- **youtube.force-ssl** : "Manage YouTube channel settings securely"

### 5.4 Vidéo de démonstration

**YouTube video link** : `https://youtu.be/SItggjiHGwE`

**Description de la vidéo** :
```
This video demonstrates the complete OAuth consent flow for BasiraPublishing.
It shows:
1. User clicking "Sign in with Google"
2. OAuth consent screen displaying requested permissions
3. User authorizing access
4. Successful authentication and redirect to dashboard
```

### 5.5 Explication de l'utilisation

**Why does your app need these scopes?** :
```
BasiraPublishing is a social media management platform that helps content creators
manage and publish content across multiple platforms including YouTube.

We need these YouTube Data API scopes to:
- Authenticate users with their YouTube accounts
- Display channel information and analytics
- Allow users to schedule and publish videos
- Manage video metadata and settings

This enables creators to manage their YouTube content alongside other social media
platforms in a unified dashboard.
```

### 5.6 Contact information

**Developer contact** : Votre email professionnel

**Support email** : Email de support (peut être le même)

---

## Étape 6 : Vérification du domaine

Google va vérifier que vous possédez le domaine `basirapublishing.com`.

### Si pas encore fait :

1. Allez sur **Google Search Console** : https://search.google.com/search-console
2. Ajoutez votre propriété : `basirapublishing.com`
3. Vérifiez via une de ces méthodes :
   - **Fichier HTML** : Uploadez le fichier fourni par Google (déjà fait : `public/google-site-verification.html`)
   - **Meta tag HTML** : Ajoutez une balise meta dans votre page d'accueil
   - **DNS TXT record** : Ajoutez un enregistrement TXT à votre DNS

---

## Étape 7 : Soumettre la demande

1. **Relisez toutes les informations** entrées
2. Cochez la case **"J'accepte les conditions..."** si présente
3. Cliquez sur **"SUBMIT"** ou **"SOUMETTRE"**

---

## Étape 8 : Après la soumission

### Ce qui va se passer :

1. **Confirmation immédiate** : Vous verrez un message confirmant la soumission
2. **Email de confirmation** : Google vous envoie un email de confirmation
3. **Review en cours** : Le statut passe à "In review" ou "En cours de révision"
4. **Délai de traitement** : 3-7 jours ouvrables généralement (peut aller jusqu'à 6 semaines dans certains cas)

### Statut possible :

- ✅ **Approved** : Votre application est vérifiée !
- 📧 **More information needed** : Google demande des clarifications
- ❌ **Rejected** : Besoin de modifications (rare si tout est bien fait)

---

## Si vous ne trouvez pas le bouton "Submit for verification"

### Vérifications à faire :

1. **Vérifiez le type de publication** :
   - Allez dans **"Écran de consentement OAuth"**
   - Vérifiez que le **"User Type"** est **"External"** (pas "Internal")
   - Si c'est "Internal", changez-le en "External"

2. **Complétez toutes les sections obligatoires** :
   - ✅ App information
   - ✅ App domain
   - ✅ Authorized domains
   - ✅ Developer contact information
   - ✅ Scopes (au moins un scope sensible ajouté)

3. **Sauvegardez les changements** :
   - Cliquez sur **"Save and Continue"** sur chaque page
   - Terminez le wizard complet

4. **Le bouton apparaît** :
   - Une fois toutes les sections complétées
   - En bas de la page "OAuth consent screen"
   - OU dans la section "Publishing status"

---

## Politique de Confidentialité (si vous n'en avez pas)

Si Google demande une Privacy Policy et que vous n'en avez pas encore :

### Option rapide : Créer une page simple

Créez une page `/privacy` sur votre site avec ce contenu minimum :

```markdown
# Privacy Policy - BasiraPublishing

**Last updated**: [Date d'aujourd'hui]

## Information We Collect

When you use BasiraPublishing, we collect:
- Your email address for authentication
- Your social media account information (YouTube, Facebook, etc.)
- Content you create and schedule through our platform

## How We Use Your Information

We use your information to:
- Authenticate you to our service
- Allow you to manage your social media accounts
- Schedule and publish content on your behalf
- Improve our service

## Data Storage

Your data is stored securely using:
- Supabase with Row Level Security (RLS)
- Encrypted connections (HTTPS)
- Industry-standard security practices

## Third-Party Services

We connect to:
- YouTube (Google)
- Facebook
- Instagram
- TikTok
- Other social media platforms

## Your Rights

You can:
- Access your data at any time
- Delete your account and data
- Revoke access to connected accounts

## Contact

For privacy questions: [votre-email]

## Changes to This Policy

We may update this policy. Check this page for updates.
```

---

## Navigation dans Google Cloud Console

### Comment accéder à l'écran de consentement OAuth :

**Chemin 1 :**
```
Google Cloud Console
→ Menu (☰) en haut à gauche
→ APIs & Services
→ OAuth consent screen
```

**Chemin 2 :**
```
Google Cloud Console
→ Menu (☰) en haut à gauche
→ APIs & Services
→ Credentials
→ Cliquez sur "CONFIGURE CONSENT SCREEN"
```

**Chemin 3 (depuis votre page actuelle) :**
```
Vous êtes sur : Google Auth Platform → Présentation
→ Menu de gauche → Cliquez sur une autre section
→ Cherchez "OAuth consent screen" ou "Écran de consentement"
```

---

## Résumé des Actions à Faire

1. ✅ **Préparer** : Vidéo (✓), Domaine (✓), Infos (✓)
2. 🔍 **Trouver** : Écran de consentement OAuth dans le menu
3. 📝 **Remplir** : Toutes les sections du formulaire
4. 🎥 **Ajouter** : Lien vidéo YouTube
5. ✅ **Soumettre** : Cliquer sur "Submit for verification"
6. ⏳ **Attendre** : 3-7 jours pour la réponse de Google

---

## Besoin d'aide ?

Si vous êtes bloqué à une étape :
1. Prenez une capture d'écran de ce que vous voyez
2. Cherchez dans le menu de gauche "OAuth consent screen"
3. Vérifiez que le projet "BasiraPublishing" est bien sélectionné en haut

**N'hésitez pas à demander de l'aide si vous ne trouvez pas quelque chose !** 🚀
