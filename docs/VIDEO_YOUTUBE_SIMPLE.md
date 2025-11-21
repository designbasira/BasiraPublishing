# 🎬 Vidéo YouTube OAuth - Guide SIMPLE

> Ce que Google VEUT VOIR dans votre vidéo (2-3 minutes maximum)

---

## 🎯 L'ESSENTIEL

Google veut voir **UNE SEULE CHOSE** : **L'écran de consentement OAuth Google**

C'est tout. Le reste est secondaire.

---

## 📹 CE QU'IL FAUT FILMER (Minute par Minute)

### [00:00 - 00:30] Début

1. Ouvrir **basirapublishing.com**
2. Cliquer sur **"Se connecter"**
3. Se connecter à votre compte

**C'est tout. Pas besoin d'explications.**

---

### [00:30 - 01:00] Navigation

1. Cliquer sur **"Comptes"** dans le menu
2. Voir la liste des plateformes
3. Trouver **YouTube** (icône rouge)

**C'est tout. Continuez.**

---

### [01:00 - 01:10] Clic

1. Cliquer sur **"Connecter YouTube"**
2. La page commence à charger

**C'est tout. Attendez.**

---

### ⭐ [01:10 - 02:00] ÉCRAN OAUTH (LE PLUS IMPORTANT) ⭐

**Google redirige vers `accounts.google.com`**

**CE QUE GOOGLE DOIT VOIR :**

```
┌─────────────────────────────────────────────┐
│  https://accounts.google.com/...            │  ← URL visible
├─────────────────────────────────────────────┤
│                                             │
│  [LOGO BASIRA]                              │  ← Votre logo
│                                             │
│  BasiraPublishing wants to access           │  ← Nom de l'app
│  your Google Account                        │
│                                             │
│  john@gmail.com                             │  ← Compte Google
│                                             │
│  This will allow BasiraPublishing to:       │
│                                             │
│  ✓ View your YouTube account                │  ← Permissions
│  ✓ Manage your YouTube videos               │
│  ✓ ...                                      │
│                                             │
│  [ Cancel ]  [ Allow ]                      │  ← Boutons
│                                             │
└─────────────────────────────────────────────┘
```

**ACTIONS :**
1. **ARRÊTER et ATTENDRE** 20-30 secondes sur cet écran
2. **SCROLLER** pour montrer TOUTES les permissions
3. **MONTRER** clairement l'URL `accounts.google.com` en haut
4. **ZOOM** si le texte est petit

**⚠️ SI CET ÉCRAN N'EST PAS VISIBLE → VIDÉO REJETÉE**

---

### [02:00 - 02:20] Autorisation

1. Cliquer sur **"Allow"** (Autoriser)
2. Attendre le retour vers BasiraPublishing

**C'est tout.**

---

### [02:20 - 03:00] Confirmation

1. Message : **"YouTube connecté avec succès"**
2. Voir le compte YouTube connecté (badge vert)
3. Voir le nom du compte YouTube

**FIN.**

---

## 🎥 COMMENT FILMER

### Option 1 : Loom (Le Plus Simple)

1. Aller sur : **https://www.loom.com/**
2. Cliquer sur **"Start Recording"**
3. Choisir **"Screen only"**
4. Cliquer sur **"Start Recording"**
5. Faire la démo (3 minutes)
6. Cliquer sur **"Stop"**
7. Copier le lien généré
8. **Mettre en "Unlisted"** (pas public)

**Durée : 5 minutes**

---

### Option 2 : OBS Studio (Gratuit)

1. Télécharger : **https://obsproject.com/**
2. Installer et ouvrir
3. Sources → **"Display Capture"**
4. Cliquer sur **"Start Recording"**
5. Faire la démo
6. Cliquer sur **"Stop Recording"**
7. Fichier sauvegardé automatiquement
8. Uploader sur YouTube (Unlisted)

**Durée : 10 minutes**

---

### Option 3 : Windows Game Bar (Déjà installé)

1. Appuyer sur **Win + G**
2. Cliquer sur le bouton **"Enregistrer"** ⚫
3. Faire la démo
4. Appuyer sur **Win + Alt + R** pour arrêter
5. Vidéo dans **"Videos/Captures"**
6. Uploader sur YouTube (Unlisted)

**Durée : 5 minutes**

---

## 📤 UPLOADER LA VIDÉO

### Sur YouTube

1. Aller sur : **https://studio.youtube.com/**
2. **"Create"** → **"Upload videos"**
3. Sélectionner votre vidéo
4. **Titre** : `BasiraPublishing YouTube OAuth Demo`
5. **Visibilité** : **"Unlisted"** ⚠️ (PAS PUBLIC)
6. Copier le lien : `https://www.youtube.com/watch?v=XXXXXXX`

---

## ✅ CHECKLIST AVANT D'ENVOYER

Vérifiez que votre vidéo contient :

- [ ] ✅ Écran OAuth Google visible (`accounts.google.com`)
- [ ] ✅ URL `accounts.google.com` visible dans la barre d'adresse
- [ ] ✅ Logo BasiraPublishing sur l'écran OAuth
- [ ] ✅ Permissions listées et lisibles
- [ ] ✅ Clic sur "Allow"
- [ ] ✅ Retour vers BasiraPublishing
- [ ] ✅ Confirmation de connexion

**SI UN SEUL MANQUE → REFAIRE LA VIDÉO**

---

## 🚨 PROBLÈME : L'ÉCRAN OAUTH NE S'AFFICHE PAS

### Cause : Application en mode "Testing"

**Solution :**

1. Aller sur : **https://console.cloud.google.com/**
2. Sélectionner votre projet
3. **APIs & Services** → **OAuth consent screen**
4. Cliquer sur **"PUBLISH APP"**
5. Confirmer
6. ✅ Status : "In Production"

**Maintenant retester → L'écran OAuth devrait apparaître**

---

### Cause : Compte déjà autorisé

**Solution :**

1. Aller sur : **https://myaccount.google.com/permissions**
2. Trouver **"BasiraPublishing"**
3. Cliquer sur **"Remove access"**
4. Retester la connexion
5. ✅ L'écran OAuth apparaîtra

---

## 📧 ENVOYER À GOOGLE

Une fois la vidéo prête :

**Répondre DIRECTEMENT** à l'email de Google :

```
Dear Third Party Data Safety Team,

I have created the demo video showing the OAuth workflow.
Video link: https://www.youtube.com/watch?v=XXXXXXX

The video shows:
- User clicking "Connect YouTube"
- Redirection to Google OAuth consent screen (accounts.google.com)
- BasiraPublishing logo and permissions displayed
- User clicking "Allow"
- Successful connection confirmation

Best regards,
[Votre Nom]
```

**⚠️ NE PAS créer un nouvel email, RÉPONDRE à celui de Google !**

---

## 🎯 RÉCAPITULATIF ULTRA SIMPLE

1. **Filmer** : 3 minutes de votre écran
2. **Montrer** : L'écran OAuth Google (le plus important)
3. **Uploader** : Sur YouTube (Unlisted)
4. **Envoyer** : Lien à Google par email

**Temps total : 30 minutes**

---

## ❓ QUESTIONS FRÉQUENTES

**Q : Combien de temps doit durer la vidéo ?**
→ 2-4 minutes. Pas plus.

**Q : Dois-je parler dans la vidéo ?**
→ Non, pas obligatoire. Silence = OK.

**Q : En quelle langue ?**
→ Peu importe. L'important est de VOIR l'écran OAuth.

**Q : Quelle qualité vidéo ?**
→ Minimum 720p (HD). 1080p c'est mieux.

**Q : Puis-je mettre la vidéo en public ?**
→ Non, "Unlisted" seulement. Sinon tout le monde la verra.

**Q : Combien de temps Google met pour répondre ?**
→ 3-7 jours ouvrables après votre réponse.

---

**BONNE CHANCE ! 🚀**

**L'écran OAuth Google = 80% de la vidéo**
**Le reste = 20%**

**SIMPLE, non ? 😊**
