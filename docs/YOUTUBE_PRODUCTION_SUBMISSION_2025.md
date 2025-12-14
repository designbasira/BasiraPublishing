# Soumission YouTube API Production - Decembre 2025

> Guide complet pour passer de Test a Production sur YouTube Data API

---

## Statut Actuel

| Element | Statut |
|---------|--------|
| Mode actuel | Test (100 utilisateurs max) |
| Tokens | Expirent apres 7 jours |
| Publication videos | Non autorisee |
| Objectif | Mode Production |

---

## Prerequis Avant Soumission

### 1. Domaine Verifie

- [ ] Domaine `basirapublishing.com` verifie sur Google Search Console
- [ ] URL: https://search.google.com/search-console

**Verification DNS:**
```bash
# Verifier que le TXT record existe
nslookup -type=TXT basirapublishing.com
# Doit afficher: google-site-verification=XXXXX
```

### 2. Pages Legales en Place

- [ ] Politique de confidentialite: https://basirapublishing.com/privacy
- [ ] Conditions d'utilisation: https://basirapublishing.com/terms
- [ ] Page de suppression des donnees: https://basirapublishing.com/data-deletion

### 3. Application Fonctionnelle

- [ ] Connexion YouTube fonctionne en mode test
- [ ] L'ecran de consentement OAuth s'affiche correctement
- [ ] La redirection callback fonctionne

---

## Etape 1: Acceder a Google Cloud Console

1. Aller sur: https://console.cloud.google.com/
2. Selectionner le projet: **basirapublishing**
3. Menu ☰ → **APIs & Services** → **OAuth consent screen**

---

## Etape 2: Verifier la Configuration OAuth

### Informations de l'Application

| Champ | Valeur |
|-------|--------|
| App name | BasiraPublishing |
| User support email | contact@basirapublishing.com |
| App logo | Logo BasiraPublishing (512x512 px) |
| Application home page | https://basirapublishing.com |
| Application privacy policy | https://basirapublishing.com/privacy |
| Application terms of service | https://basirapublishing.com/terms |
| Authorized domains | basirapublishing.com |
| Developer contact | votre-email@example.com |

---

## Etape 3: Scopes YouTube Requis

### Scopes Necessaires

```
https://www.googleapis.com/auth/youtube.readonly
https://www.googleapis.com/auth/youtube.upload
https://www.googleapis.com/auth/youtube.force-ssl
https://www.googleapis.com/auth/userinfo.email
https://www.googleapis.com/auth/userinfo.profile
```

### Justification des Scopes (a copier)

#### youtube.readonly
```
BasiraPublishing needs this scope to:
- Display the user's YouTube channel information in our dashboard
- Show channel statistics (subscribers, views, videos count)
- List existing videos for the user to manage
- Provide analytics and performance metrics

This allows content creators to view their YouTube presence alongside
other social media platforms in a unified interface.
```

#### youtube.upload
```
BasiraPublishing needs this scope to:
- Allow users to upload and publish videos to their YouTube channel
- Schedule video publications for optimal posting times
- Support multi-platform content distribution from a single interface

This is the core functionality of our social media management platform,
enabling creators to manage their YouTube content efficiently alongside
other platforms like Instagram, TikTok, and Facebook.
```

#### youtube.force-ssl
```
BasiraPublishing needs this scope to:
- Manage video metadata (titles, descriptions, tags)
- Update video settings and privacy options
- Handle video thumbnails and end screens
- Ensure all API communications are secure

This enables comprehensive video management capabilities while
maintaining the highest security standards for user data.
```

---

## Etape 4: Preparer la Video de Demonstration

### Ce que Google veut voir

1. Page d'accueil BasiraPublishing
2. Clic sur "Connecter YouTube"
3. **Ecran de consentement Google OAuth** (CRITIQUE!)
4. Liste des permissions demandees
5. Clic sur "Autoriser"
6. Redirection et confirmation de connexion
7. Compte YouTube affiche dans le dashboard

### Script Video (2-3 minutes)

```
[00:00-00:10] Titre: "BasiraPublishing - YouTube OAuth Demo"
              URL visible: https://basirapublishing.com

[00:10-00:25] - Se connecter a BasiraPublishing
              - Naviguer vers le Dashboard

[00:25-00:40] - Aller dans "Comptes Connectes" / "Projets"
              - Montrer YouTube non connecte

[00:40-01:00] - Cliquer sur "Connecter YouTube"
              - MONTRER LA REDIRECTION vers accounts.google.com
              - URL visible dans la barre d'adresse

[01:00-01:30] - ECRAN DE CONSENTEMENT OAUTH (IMPORTANT!)
              - Montrer le nom "BasiraPublishing"
              - Montrer les permissions demandees:
                * "See your YouTube channel info"
                * "Upload videos to your YouTube channel"
                * "Manage your YouTube account"
              - FAIRE UN ZOOM sur cet ecran

[01:30-01:50] - Cliquer sur "Autoriser" / "Allow"
              - Montrer la redirection vers basirapublishing.com

[01:50-02:10] - Confirmation: "YouTube connecte avec succes"
              - Montrer le compte YouTube dans l'interface
              - Badge "Connecte" visible

[02:10-02:30] - Aller sur "Creer une publication"
              - Montrer que YouTube est selectionnable
              - Fin: "OAuth Workflow Complete"
```

### Outils d'Enregistrement

| Outil | Plateforme | Gratuit |
|-------|------------|---------|
| OBS Studio | Windows/Mac/Linux | Oui |
| Loom | Web | 5 min gratuit |
| Windows Game Bar | Windows 10/11 | Oui |
| QuickTime | macOS | Oui |

### Parametres Recommandes

- Resolution: 1080p (1920x1080)
- Format: MP4
- Duree: 2-3 minutes max
- Audio: Optionnel (texte a l'ecran suffit)

### Heberger la Video

**Option 1: YouTube (Recommande)**
1. Uploader sur YouTube
2. Mettre en "Non repertorie" (Unlisted)
3. Titre: "BasiraPublishing - YouTube OAuth Consent Flow Demo"
4. Copier le lien

**Option 2: Google Drive**
1. Uploader sur Drive
2. Partager avec "Tous les utilisateurs avec le lien"
3. Copier le lien

---

## Etape 5: Soumettre pour Verification

### Dans Google Cloud Console

1. APIs & Services → OAuth consent screen
2. Section "Publishing status"
3. Cliquer sur **"PUBLISH APP"** ou **"PUBLIER L'APPLICATION"**
4. Confirmer le passage en Production

### Si le bouton n'apparait pas

Verifier que:
- [ ] User Type = "External" (pas Internal)
- [ ] Toutes les sections sont completees
- [ ] Au moins un scope sensible est ajoute
- [ ] Le domaine est verifie

---

## Etape 6: Remplir le Formulaire de Verification

### Informations Requises

**1. Application Homepage**
```
https://basirapublishing.com
```

**2. Privacy Policy URL**
```
https://basirapublishing.com/privacy
```

**3. Terms of Service URL**
```
https://basirapublishing.com/terms
```

**4. Demo Video URL**
```
[Votre lien YouTube non repertorie]
```

**5. Why does your app need these scopes?**
```
BasiraPublishing is a comprehensive social media management platform
designed for content creators and businesses.

Our platform helps users:
1. Manage multiple social media accounts from one dashboard
2. Schedule and publish content across platforms (YouTube, Instagram,
   TikTok, Facebook, Twitter, LinkedIn)
3. View unified analytics and performance metrics
4. Collaborate on content creation with team members

For YouTube specifically, we need:
- youtube.readonly: To display channel info and video analytics
- youtube.upload: To allow scheduled video publishing
- youtube.force-ssl: To manage video metadata securely

Our target users are:
- Content creators managing multiple channels
- Social media managers handling client accounts
- Businesses with active social media presence
- Marketing agencies

We store minimal user data and follow GDPR/CCPA guidelines.
Users can delete their data at any time through our data deletion page.
```

**6. How will the data be used?**
```
Data collected through YouTube API is used exclusively to:

1. Display user's channel information in their dashboard
2. Show video analytics and statistics
3. Enable video uploads and scheduling
4. Manage video metadata (titles, descriptions)

We do NOT:
- Share data with third parties
- Use data for advertising
- Store data beyond what's necessary
- Access data without explicit user consent

Data retention:
- OAuth tokens: Stored encrypted, refreshed as needed
- Video metadata: Cached temporarily for display
- Analytics: Fetched in real-time, not permanently stored

Users can revoke access and delete their data at any time.
```

---

## Etape 7: Apres la Soumission

### Delais Typiques

| Phase | Duree |
|-------|-------|
| Review initiale | 3-7 jours |
| Questions supplementaires | +3-5 jours |
| Approbation finale | 1-2 semaines total |
| Cas complexes | Jusqu'a 6 semaines |

### Statuts Possibles

- **In Review**: En cours d'examen
- **Needs Info**: Google demande des clarifications
- **Approved**: Approuve - Mode Production actif!
- **Rejected**: Refuse (rare, necessite modifications)

### Si Google Demande Plus d'Infos

Repondre DIRECTEMENT a l'email recu (ne pas creer un nouveau thread).

Template de reponse:
```
Subject: Re: OAuth Verification for BasiraPublishing

Dear Google Verification Team,

Thank you for your review. Here are the requested clarifications:

[Repondre aux questions specifiques]

Demo video: [URL]
Privacy policy: https://basirapublishing.com/privacy
Data deletion: https://basirapublishing.com/data-deletion

Please let me know if you need additional information.

Best regards,
[Votre nom]
BasiraPublishing
```

---

## Checklist Finale

Avant de soumettre:

- [ ] Domaine verifie sur Google Search Console
- [ ] Politique de confidentialite accessible et complete
- [ ] Conditions d'utilisation accessibles
- [ ] Page de suppression des donnees fonctionnelle
- [ ] Video de demo enregistree et uploadee
- [ ] Ecran OAuth visible dans la video
- [ ] Toutes les justifications de scopes redigees
- [ ] Email de contact valide

---

## Apres Approbation

Une fois approuve:

1. **Mode Production actif** - Plus de limite de 100 utilisateurs
2. **Tokens long terme** - Plus d'expiration a 7 jours
3. **Publication autorisee** - Upload de videos possible
4. **Pas d'ecran "App non verifiee"** - Experience utilisateur fluide

---

## Liens Utiles

- Google Cloud Console: https://console.cloud.google.com/
- Search Console: https://search.google.com/search-console
- YouTube API Docs: https://developers.google.com/youtube/v3
- OAuth Verification: https://support.google.com/cloud/answer/9110914

---

**Bonne chance pour l'approbation YouTube! 🚀**
