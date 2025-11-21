# 🎬 Script de Vidéo de Démo OAuth YouTube

> Guide complet pour créer la vidéo de démonstration du flux OAuth YouTube pour la vérification Google

---

## 📋 Checklist Avant de Commencer

- [ ] Application déployée en production : https://basirapublishing.com
- [ ] Flux OAuth YouTube fonctionnel
- [ ] Compte YouTube de test prêt
- [ ] Logiciel d'enregistrement installé (OBS, Loom, etc.)
- [ ] Fermer tous les onglets/applications inutiles
- [ ] Activer le mode "Ne pas déranger"
- [ ] Tester le flux OAuth une fois pour être sûr

---

## 🎥 Paramètres d'Enregistrement

### Configuration Vidéo
- **Résolution** : 1920x1080 (Full HD) ou minimum 1280x720 (HD)
- **Format** : MP4 (H.264)
- **Frame Rate** : 30 FPS
- **Qualité** : Haute (bitrate minimum 5000 kbps)
- **Durée cible** : 2-4 minutes

### Configuration Audio (Optionnel mais Recommandé)
- **Microphone** : Casque ou micro USB
- **Volume** : Niveau moyen, parole claire
- **Langue** : Anglais de préférence (requis pour Google)
- **Pas de musique de fond** (distrayant)

### Paramètres OBS Studio

```
Sources:
✓ Display Capture (Écran complet)
  OU
✓ Window Capture (Fenêtre du navigateur uniquement)

Settings:
- Output Mode: Simple
- Recording Quality: High Quality, Medium File Size
- Recording Format: mp4
- Encoder: x264
```

---

## 📝 Script Complet de la Vidéo

### INTRO [00:00 - 00:20]

**[Écran : Page d'accueil BasiraPublishing]**

**Narration (Anglais) :**
> "Hello, this is a demonstration of the BasiraPublishing YouTube OAuth workflow. BasiraPublishing is a multi-platform social media management tool. Let me show you how users connect their YouTube accounts."

**Actions à l'écran :**
1. Afficher la page d'accueil : `https://basirapublishing.com`
2. Scroller légèrement pour montrer quelques fonctionnalités
3. Montrer le logo BasiraPublishing en haut à gauche

**Texte à l'écran (optionnel) :**
```
BasiraPublishing
OAuth Demo - YouTube Connection
```

---

### CONNEXION [00:20 - 00:40]

**[Écran : Modal de connexion]**

**Narration :**
> "First, I will log in to the application using my test account."

**Actions à l'écran :**
1. Cliquer sur le bouton **"Login"** ou **"Sign In"** dans le header
2. Entrer les identifiants du compte de test
   - Email : `demo@basirapublishing.com` (ou votre compte test)
   - Mot de passe : `••••••••`
3. Cliquer sur **"Se connecter"**
4. Attendre le chargement (2-3 secondes)
5. Arriver sur le Dashboard

**Texte à l'écran :**
```
Step 1: Login to BasiraPublishing
```

---

### NAVIGATION VERS COMPTES [00:40 - 01:00]

**[Écran : Dashboard]**

**Narration :**
> "Now, I will navigate to the Connected Accounts page to link my YouTube account."

**Actions à l'écran :**
1. Montrer le Dashboard quelques secondes
2. Dans le menu latéral gauche, cliquer sur **"Comptes"** ou **"Connected Accounts"**
3. Attendre que la page charge
4. Montrer la liste des plateformes disponibles :
   - Instagram
   - TikTok
   - **YouTube** ← Focus ici
   - Twitter
   - LinkedIn
   - etc.

**Texte à l'écran :**
```
Step 2: Navigate to Connected Accounts
```

---

### INITIATION OAUTH [01:00 - 01:20]

**[Écran : Page Comptes Connectés]**

**Narration :**
> "Here we can see YouTube is currently disconnected. I will click the Connect button to start the OAuth flow."

**Actions à l'écran :**
1. Montrer la carte YouTube avec le statut **"Disconnected"** (rouge)
2. Cliquer sur le bouton **"Connect YouTube"** ou **"Connecter"**
3. ⚠️ **IMPORTANT** : Montrer clairement le début de la redirection
4. Observer que la page commence à changer

**Texte à l'écran :**
```
Step 3: Click "Connect YouTube"
```

---

### ⭐ ÉCRAN OAUTH GOOGLE [01:20 - 02:00] ⭐

**[Écran : Google OAuth Consent Screen]**

**Narration (TRÈS IMPORTANT) :**
> "The application now redirects to the Google OAuth consent screen. This is where users authorize BasiraPublishing to access their YouTube account. As you can see, the consent screen displays our application name, logo, and the specific permissions we are requesting."

**Actions à l'écran (RALENTIR ICI) :**

1. **Montrer l'URL dans la barre d'adresse** (ZOOM si nécessaire)
   ```
   https://accounts.google.com/o/oauth2/v2/auth?client_id=...
   ```

2. **Affichage de l'écran de consentement - Bien montrer :**
   - ✅ Logo de BasiraPublishing (en haut)
   - ✅ Texte : "BasiraPublishing wants to access your Google Account"
   - ✅ Nom du compte Google (email affiché)
   - ✅ Bouton pour changer de compte (si plusieurs)

3. **Scroller pour montrer TOUTES les permissions demandées :**
   - "View your YouTube account"
   - "Manage your YouTube videos"
   - "See, edit, and permanently delete your YouTube videos"
   - (Autres scopes selon votre configuration)

4. **Montrer la section "BasiraPublishing will be able to:"**
   - Liste des permissions en détail

5. **Montrer les boutons en bas :**
   - "Cancel" (gauche)
   - "Allow" ou "Autoriser" (droite, en bleu)

**⚠️ CRITIQUES :**
- Passer au moins **20-30 secondes** sur cet écran
- Faire un **zoom** si le texte est petit
- S'assurer que **tout est lisible**
- Montrer clairement l'URL `accounts.google.com`

**Texte à l'écran :**
```
⭐ Google OAuth Consent Screen
- Application: BasiraPublishing
- Permissions: YouTube Data Access
```

---

### AUTORISATION [02:00 - 02:15]

**[Écran : Toujours sur Google OAuth]**

**Narration :**
> "After reviewing the permissions, I will click Allow to authorize the connection."

**Actions à l'écran :**
1. Scroller jusqu'en bas si nécessaire
2. Cliquer sur le bouton **"Allow"** ou **"Autoriser"**
3. Montrer le chargement (spinner Google)

**Texte à l'écran :**
```
Step 4: Click "Allow"
```

---

### REDIRECTION CALLBACK [02:15 - 02:30]

**[Écran : Redirection vers BasiraPublishing]**

**Narration :**
> "Google now redirects back to BasiraPublishing with the authorization code."

**Actions à l'écran :**
1. Observer la redirection vers :
   ```
   https://basirapublishing.com/auth/callback/youtube?code=...
   ```
2. Montrer l'URL dans la barre d'adresse
3. Attendre le traitement (spinner/loading de votre app)
4. Attendre la redirection vers la page "Comptes Connectés"

**Texte à l'écran :**
```
Step 5: OAuth Callback Processing
```

---

### CONFIRMATION [02:30 - 02:50]

**[Écran : Page Comptes Connectés]**

**Narration :**
> "Success! The YouTube account is now connected to BasiraPublishing. We can see the account name, profile picture, and a connected status badge."

**Actions à l'écran :**
1. Montrer le toast/notification de succès :
   - "YouTube connecté avec succès !" (vert)
2. Montrer la carte YouTube avec le nouveau statut :
   - Badge **"Connected"** (vert) ✅
   - Nom du compte YouTube
   - Photo de profil YouTube (avatar)
   - Nombre d'abonnés (si affiché)
   - Date de connexion

**Texte à l'écran :**
```
✓ YouTube Account Connected Successfully
```

---

### UTILISATION [02:50 - 03:20]

**[Écran : Page Créer une Publication]**

**Narration :**
> "Now that YouTube is connected, I can use it to publish content. Let me navigate to the Create Post page."

**Actions à l'écran :**
1. Cliquer sur **"Créer"** ou **"Create Post"** dans le menu
2. Montrer l'interface de création
3. Montrer que YouTube est maintenant disponible :
   - Checkbox **"YouTube"** visible et cochable
   - Icône YouTube affichée
   - Compte YouTube affiché (nom + avatar)
4. (Optionnel) Écrire un exemple de texte et sélectionner YouTube

**Texte à l'écran :**
```
Step 6: YouTube Ready to Publish
```

---

### OUTRO [03:20 - 03:30]

**[Écran : Retour sur la page Comptes Connectés]**

**Narration :**
> "This completes the OAuth workflow demonstration. The user has successfully connected their YouTube account and can now publish content directly from BasiraPublishing."

**Actions à l'écran :**
1. Retourner sur la page "Comptes Connectés"
2. Montrer la liste des comptes connectés
3. YouTube affiché avec le badge "Connected"

**Texte à l'écran :**
```
OAuth Workflow Complete ✓

BasiraPublishing
https://basirapublishing.com
```

**[FADE OUT]**

---

## 🎨 Post-Production (Optionnel)

### Édition Recommandée

1. **Ajouter un titre d'ouverture** (5 secondes)
   ```
   BasiraPublishing
   YouTube OAuth Workflow Demo
   For Google OAuth Verification
   ```

2. **Ajouter des flèches/annotations** sur :
   - Le bouton "Connect YouTube"
   - L'URL `accounts.google.com` dans la barre d'adresse
   - Les permissions sur l'écran de consentement
   - Le bouton "Allow"

3. **Ralentir la vidéo** sur l'écran de consentement (01:20 - 02:00)
   - Vitesse : 0.75x ou 0.5x
   - Pour que Google puisse bien voir tous les détails

4. **Ajouter des sous-titres** (si pas de narration audio)

### Logiciels d'Édition Gratuits

- **DaVinci Resolve** (Gratuit, professionnel)
- **Shotcut** (Gratuit, open-source)
- **iMovie** (macOS, déjà installé)
- **Clipchamp** (Windows 11, déjà installé)

---

## 📤 Export et Upload

### Paramètres d'Export

```
Format: MP4 (H.264)
Résolution: 1920x1080 ou 1280x720
Frame Rate: 30 FPS
Bitrate: 5000-8000 kbps
Audio: AAC, 128 kbps
```

### Upload sur YouTube

1. Aller sur : https://studio.youtube.com/
2. Cliquer sur **"Create"** → **"Upload videos"**
3. Sélectionner votre vidéo
4. **Paramètres** :
   - **Titre** : `BasiraPublishing - YouTube OAuth Workflow Demo`
   - **Description** :
     ```
     This video demonstrates the complete OAuth workflow for BasiraPublishing's
     YouTube integration. It shows the Google OAuth consent screen and the
     authorization process.

     Application: BasiraPublishing
     Website: https://basirapublishing.com
     Purpose: Google OAuth Verification
     ```
   - **Visibilité** : **"Unlisted"** (Non répertorié) ⚠️ PAS PUBLIC
   - **Audience** : "No, it's not made for kids"
5. Cliquer sur **"Save"**
6. Copier le lien : `https://www.youtube.com/watch?v=XXXXXXXXX`

### Alternative : Google Drive

1. Aller sur : https://drive.google.com/
2. Cliquer sur **"New"** → **"File upload"**
3. Sélectionner votre vidéo
4. Clic droit sur la vidéo → **"Get link"**
5. Définir sur **"Anyone with the link can view"**
6. Copier le lien

---

## ✅ Checklist Finale Avant Envoi

- [ ] Vidéo montre l'écran de consentement Google OAuth (01:20 - 02:00)
- [ ] URL `accounts.google.com` visible dans la barre d'adresse
- [ ] Logo BasiraPublishing visible sur l'écran de consentement
- [ ] Permissions listées et lisibles
- [ ] Flux complet du début à la fin
- [ ] Durée : 2-4 minutes
- [ ] Résolution minimum 720p
- [ ] Vidéo uploadée en "Unlisted" sur YouTube
- [ ] Lien copié et testé (accessible sans login)

---

## 📧 Utiliser le Lien dans l'Email

Une fois la vidéo uploadée, ajoutez le lien dans votre réponse à Google :

```
✅ 2. OAuth Consent Screen Demo Video
I have created a new demo video showing the complete OAuth workflow.
Video link: https://www.youtube.com/watch?v=XXXXXXXXX

The video demonstrates:
- User navigating to the YouTube connection page
- Clicking "Connect YouTube"
- Redirection to Google OAuth consent screen (accounts.google.com)
- Consent screen displaying requested permissions and BasiraPublishing logo
- User authorizing the application
- Successful callback and connection confirmation
```

---

## 🎯 Points Critiques à Respecter

### ⭐ Les 3 Éléments INDISPENSABLES pour Google

1. **L'écran de consentement OAuth** (`accounts.google.com`)
   - Doit être visible au moins 20-30 secondes
   - URL Google claire dans la barre d'adresse

2. **Le logo de BasiraPublishing**
   - Doit apparaître sur l'écran de consentement
   - Preuve que c'est votre application

3. **Les permissions demandées**
   - Doivent être listées et lisibles
   - Montrer que l'utilisateur sait ce qu'il autorise

**Si ces 3 éléments ne sont PAS dans la vidéo, Google refusera ! ⚠️**

---

## 📞 Problèmes Fréquents

### "Écran de consentement ne s'affiche pas"

**Causes possibles :**
1. Application en mode "Testing" → Passer en "Production"
2. Compte Google déjà autorisé → Révoquer l'accès d'abord
3. Redirect URI incorrect → Vérifier la configuration

**Solution :**
1. Google Cloud Console → OAuth consent screen → **Publish App**
2. Révoquer l'accès : https://myaccount.google.com/permissions
3. Tester avec un compte Google différent

### "Logo ne s'affiche pas sur l'écran OAuth"

**Solution :**
1. Google Cloud Console → OAuth consent screen
2. Upload un logo **carré** (120x120px minimum)
3. Format : PNG ou JPG
4. Attendre 5-10 minutes pour la propagation

---

**Bonne chance pour votre vidéo ! 🎬**
