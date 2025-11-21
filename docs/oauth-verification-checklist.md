# ✅ Checklist de Vérification OAuth YouTube

> Utilisez cette checklist pour vous assurer que tout est correctement configuré avant de répondre à Google

---

## 📋 Configuration Google Cloud Console

### OAuth Consent Screen

Accéder : https://console.cloud.google.com/apis/credentials/consent

- [ ] **Publishing Status** : `In Production` (pas "Testing")
- [ ] **App Name** : "BasiraPublishing"
- [ ] **User Support Email** : Votre email
- [ ] **App Logo** : Logo BasiraPublishing (carré, min 120x120px)
- [ ] **App Domain** :
  - [ ] Application home page : `https://basirapublishing.com`
  - [ ] Application privacy policy : `https://basirapublishing.com/privacy-policy`
  - [ ] Application terms of service : `https://basirapublishing.com/terms-of-service`
- [ ] **Authorized Domains** :
  - [ ] `basirapublishing.com`
  - [ ] `vercel.app` (si utilise Vercel)
- [ ] **Developer Contact Information** : Votre email

### OAuth Client ID

Accéder : https://console.cloud.google.com/apis/credentials

- [ ] **Type** : Web application
- [ ] **Name** : "BasiraPublishing Web Client"
- [ ] **Authorized JavaScript origins** :
  - [ ] `https://basirapublishing.com`
  - [ ] `https://www.basirapublishing.com`
  - [ ] `http://localhost:3000` (pour dev)
- [ ] **Authorized redirect URIs** :
  - [ ] `https://basirapublishing.com/auth/callback/youtube`
  - [ ] `https://www.basirapublishing.com/auth/callback/youtube`
  - [ ] `http://localhost:3000/auth/callback/youtube` (pour dev)

### YouTube Data API v3

Accéder : https://console.cloud.google.com/apis/library/youtube.googleapis.com

- [ ] **Status** : `Enabled` ✅

### Scopes Demandés

- [ ] `https://www.googleapis.com/auth/youtube.readonly`
  - Voir les informations du compte YouTube
- [ ] `https://www.googleapis.com/auth/youtube.upload`
  - Uploader des vidéos
- [ ] `https://www.googleapis.com/auth/youtube.force-ssl`
  - Gérer le compte YouTube

**Note** : Ne demandez QUE les scopes dont vous avez vraiment besoin !

---

## 🌐 Vérification du Domaine

### Google Search Console

Accéder : https://search.google.com/search-console

- [ ] Propriété ajoutée : `basirapublishing.com`
- [ ] **Statut** : ✅ Vérifié
- [ ] **Méthode** : DNS TXT record

### Vérifier le DNS TXT Record

Outil : https://mxtoolbox.com/TXTLookup.aspx

1. Entrer : `basirapublishing.com`
2. Chercher une ligne contenant : `google-site-verification=`
3. - [ ] Enregistrement TXT trouvé ✅

### Tester la Propagation DNS

```bash
# macOS / Linux
dig basirapublishing.com TXT

# Windows
nslookup -type=TXT basirapublishing.com
```

- [ ] Résultat contient `google-site-verification=` ✅

---

## 🎥 Vidéo de Démo

### Contenu Requis

- [ ] **[00:00-00:15]** Page d'accueil BasiraPublishing visible
- [ ] **[00:15-00:30]** Connexion à l'application
- [ ] **[00:30-01:00]** Navigation vers "Comptes Connectés"
- [ ] **[01:00-01:20]** Clic sur "Connecter YouTube"
- [ ] **[01:20-01:40]** ⭐ **ÉCRAN DE CONSENTEMENT GOOGLE OAUTH VISIBLE**
  - [ ] URL `accounts.google.com` visible dans la barre d'adresse
  - [ ] Logo BasiraPublishing affiché
  - [ ] Liste des permissions affichée et lisible
  - [ ] Bouton "Autoriser" visible
- [ ] **[01:40-02:00]** Clic sur "Autoriser"
- [ ] **[02:00-02:20]** Redirection vers BasiraPublishing
- [ ] **[02:20-02:40]** Confirmation "YouTube connecté"
- [ ] **[02:40-03:00]** Compte YouTube affiché dans l'interface

### Qualité Technique

- [ ] **Résolution** : Minimum 720p (1280x720)
- [ ] **Format** : MP4 ou WebM
- [ ] **Durée** : 2-4 minutes
- [ ] **Stabilité** : Pas de coupures ou sauts
- [ ] **Lisibilité** : Texte à l'écran lisible
- [ ] **Audio** : Narration claire (optionnel mais recommandé)

### Hébergement

- [ ] Vidéo uploadée sur YouTube (Non répertorié) OU Google Drive (Public)
- [ ] Lien fonctionnel et accessible sans login
- [ ] Lien copié et prêt à être envoyé à Google

---

## 🔧 Configuration de l'Application

### Variables d'Environnement

Fichier : `.env.production`

```env
# YouTube OAuth
VITE_YOUTUBE_CLIENT_ID=XXXXXXX.apps.googleusercontent.com
VITE_YOUTUBE_CLIENT_SECRET=XXXXXXX (pour backend uniquement)
VITE_YOUTUBE_REDIRECT_URI=https://basirapublishing.com/auth/callback/youtube

# App URL
VITE_APP_URL=https://basirapublishing.com
```

- [ ] Toutes les variables sont définies
- [ ] Client ID correspond à celui de Google Cloud Console
- [ ] Redirect URI correspond exactement aux URIs autorisées

### Code Source

Fichier : `src/config/oauth.ts` (ou similaire)

```typescript
export const YOUTUBE_OAUTH_CONFIG = {
  clientId: import.meta.env.VITE_YOUTUBE_CLIENT_ID,
  redirectUri: `${import.meta.env.VITE_APP_URL}/auth/callback/youtube`,
  scope: [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/youtube.upload',
  ].join(' '),
  authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenUrl: 'https://oauth2.googleapis.com/token',
};
```

- [ ] Configuration présente et correcte
- [ ] Scopes correspondent à ceux déclarés dans Google Cloud Console
- [ ] `authUrl` pointe vers `accounts.google.com` (pas `localhost` !)

### Callback Handler

Fichier : `src/components/OAuthCallback.tsx` ou `src/services/oauth/OAuthManager.ts`

- [ ] Route `/auth/callback/youtube` existe
- [ ] Handler échange le `code` contre un `access_token`
- [ ] Token est sauvegardé dans Supabase (`social_connections`)
- [ ] Redirection vers la page "Comptes Connectés" après succès
- [ ] Gestion des erreurs implémentée

---

## 🌍 Configuration du Site en Production

### Vercel / Hébergement

- [ ] Projet déployé sur : `https://basirapublishing.com`
- [ ] Variables d'environnement configurées sur Vercel
- [ ] Site accessible publiquement (pas de protection par mot de passe)
- [ ] HTTPS activé (SSL valide)

### Pages Légales

- [ ] Privacy Policy accessible : https://basirapublishing.com/privacy-policy
- [ ] Terms of Service accessible : https://basirapublishing.com/terms-of-service
- [ ] Mentions légales présentes dans les deux pages

### Test en Production

1. Aller sur : https://basirapublishing.com
2. Se connecter à l'application
3. Aller sur "Comptes Connectés"
4. Cliquer sur "Connecter YouTube"
5. - [ ] Redirection vers `accounts.google.com` ✅
6. - [ ] Écran de consentement affiché avec le logo BasiraPublishing ✅
7. - [ ] Permissions affichées ✅
8. Cliquer sur "Autoriser"
9. - [ ] Redirection vers BasiraPublishing ✅
10. - [ ] Compte YouTube connecté ✅

---

## 📧 Email de Réponse à Google

### Template Préparé

```text
Subject: Re: OAuth Dev Verification for Project 320918778481

Dear Third Party Data Safety Team,

Thank you for your review. I have addressed the highlighted issues:

✅ 1. Domain Verification
I have successfully verified my ownership of https://basirapublishing.com
through Google Search Console.
- Verification method: DNS TXT record
- Search Console Property: https://basirapublishing.com
- Status: Verified

✅ 2. OAuth Consent Screen Demo Video
I have created a new demo video showing the complete OAuth workflow.
Video link: [VOTRE_LIEN_ICI]

The video demonstrates:
- User navigating to the YouTube connection page
- Clicking "Connect YouTube"
- Redirection to Google OAuth consent screen (accounts.google.com)
- Consent screen displaying requested permissions and BasiraPublishing logo
- User authorizing the application
- Successful callback and connection confirmation

Please let me know if you need any additional information.

Best regards,
[Votre Nom]
BasiraPublishing
https://basirapublishing.com
contact@basirapublishing.com
```

- [ ] Template rempli avec vos informations
- [ ] Lien vidéo ajouté
- [ ] Prêt à être envoyé

### Envoi

- [ ] **IMPORTANT** : Répondre DIRECTEMENT à l'email de Google (pas créer un nouvel email)
- [ ] Email envoyé à : `api-oauth-dev-verification-reply+2wrey0ssiwt9a1d@google.com`
- [ ] Copie du mail sauvegardée pour vos archives

---

## ⏱️ Après l'Envoi

### Suivi

- [ ] Email de réponse envoyé le : _______________
- [ ] Confirmation de réception de Google : Oui / Non
- [ ] Délai d'attente : 3-7 jours ouvrables

### Vérifier le Statut

Accéder : https://console.cloud.google.com/apis/credentials/consent

- Onglet : **Verification Status**
- Statut actuel : _______________

### Actions si Rejet

Si Google demande des modifications :
1. Lire attentivement le feedback
2. Corriger les problèmes mentionnés
3. Répondre à l'email avec les corrections effectuées
4. Attendre une nouvelle réponse (2-5 jours)

---

## 🎉 Une Fois Approuvé

### Confirmation

- [ ] Email de Google : "Your app has been verified" ✅
- [ ] Statut dans Console : `Verified` ✅
- [ ] Plus d'écran "Application non vérifiée" lors de la connexion

### Prochaines Étapes

1. Tester le flux OAuth avec plusieurs comptes
2. Monitorer les quotas API YouTube Data
3. Implémenter le refresh automatique des tokens
4. Ajouter des logs pour suivre l'utilisation

---

## 📞 Ressources

- **Google Cloud Console** : https://console.cloud.google.com/
- **Search Console** : https://search.google.com/search-console
- **Documentation OAuth** : https://developers.google.com/identity/protocols/oauth2
- **YouTube Data API** : https://developers.google.com/youtube/v3
- **Support Google** : https://support.google.com/cloud/

---

**Dernière mise à jour** : 2025-11-21
