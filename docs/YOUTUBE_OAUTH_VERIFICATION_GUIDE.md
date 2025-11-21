# Guide de Vérification OAuth YouTube - Google

> **Date de la demande :** 20 novembre 2025
> **Project ID :** 320918778481 (basirapublishing)

---

## 📧 Problèmes Identifiés par Google

### 1. ❌ Domaine non vérifié
> "The website you provided as your homepage is not registered to you."

**Action requise :** Vérifier la propriété de `https://basirapublishing.com`

### 2. ❌ Vidéo de démo incomplète
> "Your demo video does not show the OAuth consent screen workflow."

**Action requise :** Créer une vidéo montrant le workflow OAuth complet

---

## ✅ ÉTAPE 1 : Vérification du Domaine

### A. Accéder à Google Search Console

1. Aller sur : https://search.google.com/search-console
2. Se connecter avec votre compte Google Developer (celui qui gère le projet)

### B. Ajouter le Domaine

1. Cliquer sur **"Ajouter une propriété"**
2. Choisir le type **"Domaine"** (pas "Préfixe d'URL")
3. Entrer : `basirapublishing.com`

### C. Méthode de Vérification - Enregistrement DNS

Google vous donnera un enregistrement TXT DNS. Voici comment l'ajouter :

#### Option 1 : Via Vercel (Recommandé si hébergé sur Vercel)

1. Aller sur https://vercel.com/dashboard
2. Sélectionner votre projet **BasiraPublishing**
3. Onglet **Settings** → **Domains**
4. Cliquer sur votre domaine `basirapublishing.com`
5. Section **DNS Records**
6. Cliquer **Add Record**
7. Remplir :
   - **Type** : `TXT`
   - **Name** : `@` (ou laissez vide si c'est le domaine racine)
   - **Value** : `google-site-verification=VOTRE_CODE_ICI`
   - **TTL** : 3600 (ou laissez par défaut)
8. Cliquer **Save**

#### Option 2 : Via votre Registrar DNS (ex: OVH, Cloudflare, GoDaddy)

1. Accéder à votre panneau de gestion DNS
2. Ajouter un enregistrement TXT :
   - **Host/Nom** : `@` ou `basirapublishing.com`
   - **Type** : `TXT`
   - **Valeur** : Le code fourni par Google (commence par `google-site-verification=`)
   - **TTL** : 3600

### D. Vérifier la Propagation

Attendre 5-10 minutes pour la propagation DNS, puis :

1. Retourner sur Google Search Console
2. Cliquer sur **"Vérifier"**
3. ✅ Confirmation : "Propriété vérifiée"

### E. Lier le Domaine au Projet Google Cloud

1. Aller sur : https://console.cloud.google.com/
2. Sélectionner le projet **basirapublishing** (320918778481)
3. Menu **☰** → **APIs & Services** → **Credentials**
4. Trouver votre **OAuth 2.0 Client ID** pour YouTube
5. Cliquer sur l'icône **✏️ (Edit)**
6. Section **Authorized domains** :
   - Ajouter : `basirapublishing.com`
   - Ajouter : `vercel.app` (si vous utilisez Vercel)
7. Cliquer **Save**

---

## ✅ ÉTAPE 2 : Créer la Vidéo de Démo OAuth

### A. Ce que Google Veut Voir

**Flux OAuth Complet :**
1. ✅ Page d'accueil de votre application
2. ✅ Clic sur "Connecter YouTube"
3. ✅ **Redirection vers l'écran de consentement Google OAuth** ⭐ (C'est le plus important !)
4. ✅ Sélection du compte Google
5. ✅ Écran affichant les permissions demandées (YouTube Data API scopes)
6. ✅ Clic sur "Autoriser"
7. ✅ Redirection vers votre app avec confirmation de connexion
8. ✅ Affichage du compte YouTube connecté dans votre interface

### B. Scénario de la Vidéo (Étape par Étape)

#### 🎬 Script de la Vidéo (2-3 minutes)

**[00:00 - 00:15] Introduction**
- Titre : "BasiraPublishing - YouTube OAuth Workflow"
- Montrer la landing page : https://basirapublishing.com
- Voix off (optionnel) : "This is BasiraPublishing, a multi-social media publishing platform."

**[00:15 - 00:30] Connexion à l'application**
- Cliquer sur **"Se connecter"** ou **"Login"**
- Entrer les identifiants (ou Google Sign-In)
- Arriver sur le Dashboard

**[00:30 - 01:00] Navigation vers Comptes Connectés**
- Cliquer sur **"Comptes"** ou **"Connected Accounts"** dans le menu
- Montrer la liste des plateformes disponibles
- Localiser **YouTube** (icône rouge)
- Statut : "Déconnecté" / "Not Connected"

**[01:00 - 01:20] Initiation du flux OAuth**
- Cliquer sur le bouton **"Connecter YouTube"**
- ⚠️ **IMPORTANT** : La page doit rediriger vers `accounts.google.com`
- Montrer clairement l'URL dans la barre d'adresse : `https://accounts.google.com/o/oauth2/...`

**[01:20 - 01:40] Écran de Consentement OAuth ⭐⭐⭐**
- **Ceci est LE moment critique que Google veut voir !**
- Montrer l'écran Google OAuth avec :
  - Logo de BasiraPublishing
  - Nom de l'app : "BasiraPublishing"
  - Liste des permissions demandées :
    - "View your YouTube account"
    - "Manage your YouTube videos"
    - (ou autres scopes demandés)
- Ralentir la vidéo ou faire un zoom sur cet écran
- **Bien montrer la barre d'URL Google** pour prouver que c'est authentique

**[01:40 - 02:00] Autorisation**
- Sélectionner un compte Google (si plusieurs)
- Scroller pour voir toutes les permissions
- Cliquer sur **"Autoriser"** / **"Allow"**

**[02:00 - 02:20] Redirection vers BasiraPublishing**
- Montrer la redirection vers `https://basirapublishing.com/auth/callback/youtube`
- Attendre le chargement
- Confirmation : "YouTube connecté avec succès" (toast/message)

**[02:20 - 02:40] Confirmation de la connexion**
- Montrer le compte YouTube connecté dans l'interface
- Afficher :
  - ✅ Nom du compte YouTube
  - ✅ Badge "Connecté" / "Connected" (vert)
  - ✅ Éventuellement : nombre d'abonnés, photo de profil

**[02:40 - 03:00] Utilisation de la connexion**
- Aller sur **"Créer une publication"** / **"Create Post"**
- Montrer que YouTube est maintenant sélectionnable
- Cocher la case YouTube
- (Optionnel) Créer un post exemple

**[03:00 - 03:10] Fin**
- Titre : "OAuth Workflow Complete"
- URL : https://basirapublishing.com

### C. Outils pour Enregistrer la Vidéo

#### Option 1 : OBS Studio (Gratuit, Recommandé)
- Télécharger : https://obsproject.com/
- Qualité professionnelle
- Enregistrement HD
- Gratuit et open-source

#### Option 2 : Loom (En ligne, Facile)
- https://www.loom.com/
- Enregistrement direct dans le navigateur
- Limite de 5 minutes gratuite (suffisant)
- Génère automatiquement un lien

#### Option 3 : Windows Game Bar (Windows 11)
- Appuyer sur **Win + G**
- Cliquer sur **Enregistrer**
- Simple et déjà installé

#### Option 4 : QuickTime (macOS)
- Déjà installé sur Mac
- Fichier → Nouvel enregistrement de l'écran

### D. Paramètres d'Enregistrement

- **Résolution** : Minimum 720p (1280x720), idéal 1080p
- **Format** : MP4 ou WebM
- **Durée** : 2-4 minutes maximum
- **Son** : Optionnel (narration recommandée mais pas obligatoire)
- **Sous-titres** : Optionnel (ajouter du texte si pas de voix off)

### E. Checklist Avant de Filmer

- [ ] Tester le flux OAuth une fois pour être sûr qu'il fonctionne
- [ ] Fermer tous les onglets inutiles
- [ ] Désactiver les notifications (Mode "Ne pas déranger")
- [ ] Nettoyer le bureau si visible
- [ ] Utiliser un compte YouTube de test (pas votre compte principal)
- [ ] Vérifier que le nom de l'app apparaît bien sur l'écran OAuth
- [ ] S'assurer que l'écran de consentement Google est bien en **mode Production** (pas "Test")

### F. Héberger la Vidéo

#### Option 1 : YouTube (Recommandé)
1. Uploader sur YouTube
2. Mettre en **"Non répertorié"** (Unlisted)
3. Titre : "BasiraPublishing - YouTube OAuth Workflow Demo"
4. Description : "OAuth consent screen workflow for BasiraPublishing YouTube integration"
5. Copier le lien : `https://www.youtube.com/watch?v=XXXXXXXXX`

#### Option 2 : Google Drive
1. Uploader sur Google Drive
2. Clic droit → **Obtenir le lien**
3. Définir sur **"Tous les utilisateurs avec le lien peuvent voir"**
4. Copier le lien

#### Option 3 : Loom
- Le lien est généré automatiquement après l'enregistrement

---

## ✅ ÉTAPE 3 : Répondre à l'Email de Google

### Template de Réponse

```
Subject: Re: OAuth Dev Verification for Project 320918778481 - Domain Verified & Demo Video Provided

Dear Third Party Data Safety Team,

Thank you for your review. I have addressed the highlighted issues:

✅ 1. Domain Verification
I have successfully verified my ownership of https://basirapublishing.com through Google Search Console.
- Verification method: DNS TXT record
- Search Console Property: https://basirapublishing.com
- Status: Verified

✅ 2. OAuth Consent Screen Demo Video
I have created a new demo video showing the complete OAuth workflow, including the consent screen.
Video link: [VOTRE_LIEN_YOUTUBE_ICI]

The video demonstrates:
- User navigating to the YouTube connection page
- Clicking "Connect YouTube"
- Redirection to Google OAuth consent screen (accounts.google.com)
- Consent screen displaying requested permissions
- User authorizing the application
- Successful callback and connection confirmation

Please let me know if you need any additional information.

Best regards,
[Votre Nom]
BasiraPublishing
https://basirapublishing.com
```

### Où Envoyer la Réponse

⚠️ **IMPORTANT** : Répondre **DIRECTEMENT** à l'email reçu :
- **De** : api-oauth-dev-verification-reply+2wrey0ssiwt9a1d@google.com
- **Action** : Cliquer sur **"Répondre"** (Reply)
- **Ne PAS créer un nouvel email !**

---

## 📋 Checklist Finale

Avant de répondre à Google, vérifier :

- [ ] ✅ Domaine vérifié sur Google Search Console
- [ ] ✅ Domaine ajouté dans "Authorized domains" du projet Google Cloud
- [ ] ✅ Vidéo enregistrée montrant le flux OAuth complet
- [ ] ✅ Écran de consentement Google clairement visible dans la vidéo
- [ ] ✅ Vidéo uploadée sur YouTube/Drive avec lien accessible
- [ ] ✅ Email de réponse rédigé avec le lien de la vidéo
- [ ] ✅ Réponse envoyée en **répondant directement** à l'email de Google

---

## ⏱️ Délai de Réponse Google

Après votre réponse :
- **Première réponse** : 3-7 jours ouvrables
- **Si problèmes supplémentaires** : Ils vous répondront avec des clarifications
- **Si tout est bon** : Votre app sera **vérifiée** ✅

---

## 🔧 Problèmes Fréquents

### 1. "OAuth Consent Screen not in Production"
**Solution** :
- Google Cloud Console → APIs & Services → OAuth consent screen
- Cliquer sur **"Publish App"**
- Confirmer le passage en Production

### 2. "Scopes not visible in video"
**Solution** :
- Réenregistrer la vidéo
- Scroller sur l'écran de consentement pour montrer TOUTES les permissions
- Faire un zoom si nécessaire

### 3. "Domain still not verified"
**Solution** :
- Attendre 10-15 minutes pour la propagation DNS
- Vérifier que le TXT record est bien ajouté : https://mxtoolbox.com/TXTLookup.aspx
- Entrer : `basirapublishing.com`
- Chercher : `google-site-verification=`

---

## 📞 Support

Si vous avez des questions ou problèmes :
1. Consulter : https://support.google.com/cloud/answer/9110914
2. Documentation OAuth : https://developers.google.com/identity/protocols/oauth2
3. Forum Google Cloud : https://stackoverflow.com/questions/tagged/google-oauth

---

## ✅ Une Fois Approuvé

Après l'approbation :
1. Votre app pourra être utilisée par **tous les utilisateurs YouTube**
2. Plus d'écran "Application non vérifiée"
3. Vous pourrez demander jusqu'à **100,000 utilisateurs** (quota par défaut)

---

**Bonne chance ! 🚀**
