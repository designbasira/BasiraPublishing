# Twitter/X OAuth Credentials

**Date de création:** 2025-11-14

## Informations du compte Twitter Developer

- **Compte Developer créé avec:** saidousoule@gmail.com
- **Project name:** BasiraPublishing
- **App name:** basirapublishing
- **Use case:** Building tools for businesses
- **Description:** Social media management tool for connecting X accounts

## Credentials OAuth 2.0

### Client ID
```
UnQ2MWdBNmhjWVhtQUNCdlBMRUU6MTpjaQ
```

### Client Secret
```
LXYV9oXPSl-_eAi_RSIKSIwlN8U9JtHocgNweAFxWojcMF5D9o
```

### API Keys (Legacy - pour référence)

**API Key:**
```
gRqevDR49VrBFCoyJE0L57nm6
```

**API Key Secret:**
```
1N9z2dGUM4o1hLtppJbApF8fTFY2VzmgVOcz2r4QB1ivJ4ZTLc
```

**Bearer Token:**
```
AAAAAAAAAAAAAAAAAAAAAOO15QEAAAAAN3uIL5Ho2F4903CYWVuvN7DAnb4%3D7kaPygO43xRiqynuj9lzQBcCzEkh6gnVa9yoRo8idVpmfsCJR7
```

## Configuration OAuth 2.0

### App Permissions
- **Read** (Plan Free - Lecture seule)

### Type of App
- **Web App, Automated App or Bot**

### Callback URIs / Redirect URLs
1. `https://basirapublishing.com/auth/callback/twitter`
2. `http://localhost:5173/auth/callback/twitter`

### Website URL
```
https://basirapublishing.com
```

### Organization name
```
BasiraPublishing
```

## Scopes OAuth 2.0 utilisés dans le code

```typescript
scopes: [
  'tweet.read',      // Lecture des tweets
  'users.read',      // Lecture des profils utilisateurs
  'offline.access'   // Refresh token pour accès persistant
]
```

## Limitations du plan Free

⚠️ **IMPORTANT:** Le plan Free de Twitter/X ne permet PAS de publier des tweets.

**Fonctionnalités disponibles avec plan Free:**
- ✅ Connexion OAuth
- ✅ Lecture du profil (username, followers, nombre de tweets)
- ❌ Publication de tweets (nécessite plan Basic à $100/mois)

## Pour activer la publication de tweets

Pour publier des tweets, il faudra:
1. Upgrader vers le plan **Basic** ($100/mois)
2. Ajouter le scope `tweet.write` dans la configuration OAuth
3. Activer les permissions d'écriture dans l'App Settings

## Liens utiles

- **Developer Portal:** https://developer.twitter.com/en/portal/dashboard
- **App Dashboard:** https://developer.twitter.com/en/portal/projects-and-apps
- **Documentation OAuth 2.0:** https://developer.twitter.com/en/docs/authentication/oauth-2-0

## Notes

- Account créé le: 2025-11-14
- Plan actuel: Free
- Statut: Credentials générés, app configurée
- Cette configuration a été testée: NON (code cassé, revert en cours)

---

**⚠️ Ce fichier sera supprimé plus tard - À conserver temporairement pour référence**
