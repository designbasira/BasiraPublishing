# Guide Complet : Configuration de l'Authentification Google + Supabase

Ce guide vous accompagne étape par étape pour configurer l'authentification Google et l'enregistrement des utilisateurs dans Supabase.

---

## 📋 Vue d'ensemble

Votre application BasiraPublishing utilise maintenant :
- **Supabase Auth** pour gérer l'authentification
- **Google OAuth** pour la connexion avec Google
- **Email/Password** pour l'inscription traditionnelle
- Enregistrement automatique dans la table `auth.users` de Supabase

---

## 🔧 Étape 1 : Configuration Google Cloud Console

### 1.1 Créer un projet Google Cloud

1. Allez sur https://console.cloud.google.com/
2. Cliquez sur le sélecteur de projet en haut
3. Cliquez sur **"Nouveau projet"**
4. Donnez un nom : `BasiraPublishing`
5. Cliquez sur **"Créer"**

### 1.2 Activer l'API Google OAuth

1. Dans le menu latéral, allez à **"APIs & Services" > "OAuth consent screen"**
2. Sélectionnez **"External"** (si vous n'avez pas de Google Workspace)
3. Cliquez sur **"Create"**

### 1.3 Configurer l'écran de consentement

Remplissez les informations suivantes :

| Champ | Valeur |
|-------|--------|
| **App name** | BasiraPublishing |
| **User support email** | votre-email@gmail.com |
| **App logo** | (optionnel) |
| **App domain** | Laissez vide pour l'instant |
| **Authorized domains** | (laissez vide) |
| **Developer contact** | votre-email@gmail.com |

Cliquez sur **"Save and Continue"**

### 1.4 Ajouter les scopes

1. Cliquez sur **"Add or Remove Scopes"**
2. Cochez ces scopes :
   - `openid`
   - `email`
   - `profile`
3. Cliquez sur **"Update"** puis **"Save and Continue"**

### 1.5 Créer les identifiants OAuth

1. Menu : **"APIs & Services" > "Credentials"**
2. Cliquez sur **"Create Credentials" > "OAuth client ID"**
3. Type : **Web application**
4. Nom : `BasiraPublishing Web Client`

**⚠️ IMPORTANT : Laissez les champs vides pour l'instant. On les remplira après avoir configuré Supabase.**

5. Cliquez sur **"Create"**
6. **Copiez et sauvegardez** :
   - ✅ **Client ID** : `xxxxxx.apps.googleusercontent.com`
   - ✅ **Client Secret** : `xxxxxxxxxxxxxxxxx`

---

## 🗄️ Étape 2 : Configuration Supabase

### 2.1 Accéder à votre projet Supabase

1. Allez sur https://supabase.com/dashboard
2. Sélectionnez votre projet **BasiraPublishing**
3. Si vous n'avez pas de projet, créez-en un nouveau

### 2.2 Activer Google Provider

1. Menu latéral : **Authentication > Providers**
2. Trouvez **Google** dans la liste
3. Cliquez dessus pour l'ouvrir

### 2.3 Configurer Google Provider

1. **Enable Sign in with Google** : ✅ Activez
2. **Client ID** : Collez le Client ID de Google Cloud
3. **Client Secret** : Collez le Client Secret de Google Cloud
4. Cliquez sur **"Save"**

### 2.4 Copier l'URL de Callback Supabase

Supabase affiche une URL de callback. Elle ressemble à :

```
https://[VOTRE-PROJECT-ID].supabase.co/auth/v1/callback
```

**⚠️ Copiez cette URL ! Vous en aurez besoin pour l'étape suivante.**

Exemple : `https://abcdefghijklmnop.supabase.co/auth/v1/callback`

---

## 🔙 Étape 3 : Retour à Google Cloud Console

### 3.1 Ajouter les URIs autorisées

1. Retournez sur https://console.cloud.google.com/
2. **APIs & Services > Credentials**
3. Cliquez sur votre client OAuth créé précédemment
4. Cliquez sur **"Edit"**

### 3.2 Configurer Authorized JavaScript origins

Ajoutez ces URLs :

```
http://localhost:3000
http://localhost:5173
https://votre-domaine.vercel.app
```

*(Remplacez `votre-domaine.vercel.app` par votre vrai domaine Vercel)*

### 3.3 Configurer Authorized redirect URIs

Ajoutez ces URLs :

```
https://[VOTRE-PROJECT-ID].supabase.co/auth/v1/callback
http://localhost:3000/auth/callback
https://votre-domaine.vercel.app/auth/callback
```

⚠️ **Remplacez** `[VOTRE-PROJECT-ID]` par votre vrai Project ID Supabase

### 3.4 Sauvegarder

Cliquez sur **"Save"** en bas de la page

---

## 🔐 Étape 4 : Configurer les Variables d'Environnement

### 4.1 Fichier .env local

Créez ou modifiez le fichier `.env` à la racine du projet :

```env
# Supabase Configuration
VITE_SUPABASE_URL=https://[VOTRE-PROJECT-ID].supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Optional: Pour le développement
VITE_SUPABASE_SERVICE_ROLE_KEY=votre-service-role-key
```

### 4.2 Trouver vos clés Supabase

1. Dans Supabase Dashboard : **Settings > API**
2. Copiez :
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** → `VITE_SUPABASE_ANON_KEY`

### 4.3 Vercel (Production)

1. Allez sur https://vercel.com/dashboard
2. Sélectionnez votre projet
3. **Settings > Environment Variables**
4. Ajoutez les mêmes variables :
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Cliquez sur **"Save"**

---

## 🧪 Étape 5 : Tester l'Authentification

### 5.1 Tester en local

```bash
npm run dev
```

1. Ouvrez http://localhost:3000
2. Cliquez sur **"Inscription"** ou **"Connexion"**
3. Testez les deux méthodes :

#### Test Google OAuth :
- Cliquez sur **"Continuer avec Google"**
- Sélectionnez votre compte Google
- Acceptez les permissions
- Vous devriez être redirigé vers `/dashboard`

#### Test Email/Password :
- Mode **Inscription** :
  - Remplissez Prénom, Nom, Email, Mot de passe
  - Cochez "J'accepte les CGU"
  - Cliquez sur **"Créer mon compte"**
  - Un message apparaît : "Vérifiez votre email"
  - Allez dans votre boîte mail
  - Cliquez sur le lien de confirmation

- Mode **Connexion** :
  - Entrez votre email et mot de passe
  - Cliquez sur **"Se connecter"**
  - Vous êtes redirigé vers `/dashboard`

### 5.2 Vérifier dans Supabase

1. Supabase Dashboard : **Authentication > Users**
2. Vous devriez voir votre utilisateur créé
3. Colonnes importantes :
   - `id` : UUID unique de l'utilisateur
   - `email` : Email de l'utilisateur
   - `created_at` : Date de création
   - `user_metadata` : Données supplémentaires (prénom, nom)

---

## 📊 Structure de la Base de Données

### Table `auth.users` (gérée par Supabase)

Supabase gère automatiquement cette table :

```sql
CREATE TABLE auth.users (
  id UUID PRIMARY KEY,
  email VARCHAR(255),
  encrypted_password VARCHAR(255),
  email_confirmed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  raw_app_meta_data JSONB,
  raw_user_meta_data JSONB,
  -- Autres champs...
);
```

### Données stockées automatiquement

Quand un utilisateur s'inscrit, Supabase enregistre :

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "user_metadata": {
    "first_name": "Jean",
    "last_name": "Dupont",
    "full_name": "Jean Dupont"
  },
  "app_metadata": {
    "provider": "email" // ou "google"
  }
}
```

### Créer une table de profils personnalisée (optionnel)

Si vous voulez stocker plus d'informations :

```sql
-- Créer la table profiles
CREATE TABLE public.profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  first_name TEXT,
  last_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activer RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Politique : Les utilisateurs peuvent voir leur propre profil
CREATE POLICY "Users can view own profile"
  ON public.profiles
  FOR SELECT
  USING (auth.uid() = id);

-- Politique : Les utilisateurs peuvent mettre à jour leur propre profil
CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  USING (auth.uid() = id);

-- Trigger pour créer automatiquement un profil
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'first_name',
    NEW.raw_user_meta_data->>'last_name'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger sur auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

---

## 🔍 Débogage et Résolution de Problèmes

### Problème 1 : "Error: Invalid login credentials"

**Cause** : Email ou mot de passe incorrect

**Solution** :
- Vérifiez que l'email est confirmé (check your inbox)
- Vérifiez que le mot de passe fait au moins 6 caractères
- Essayez "Mot de passe oublié"

### Problème 2 : "Error: Email not confirmed"

**Cause** : L'utilisateur n'a pas cliqué sur le lien de confirmation

**Solution** :
1. Allez dans votre boîte mail
2. Cherchez l'email de Supabase
3. Cliquez sur "Confirm your email"
4. Réessayez de vous connecter

**Alternative** : Désactiver la confirmation d'email (dev uniquement) :
1. Supabase Dashboard : **Authentication > Settings**
2. **Enable email confirmations** → Désactiver
3. ⚠️ Ne faites cela qu'en développement !

### Problème 3 : Google OAuth ne fonctionne pas

**Vérifications** :

1. ✅ Client ID et Client Secret bien copiés dans Supabase
2. ✅ URL de callback Supabase ajoutée dans Google Console
3. ✅ Domaines autorisés dans Google Console
4. ✅ OAuth Consent Screen publié (ou en test avec votre email)

**Solution** :
- Retournez à l'étape 1 et 3
- Vérifiez chaque URL (pas d'erreur de copier-coller)
- Attendez 5 minutes pour la propagation

### Problème 4 : "Supabase is not configured"

**Cause** : Variables d'environnement manquantes

**Solution** :
1. Vérifiez que `.env` existe à la racine
2. Vérifiez que les variables commencent par `VITE_`
3. Redémarrez le serveur de développement :
   ```bash
   npm run dev
   ```

### Problème 5 : Redirection après connexion ne fonctionne pas

**Cause** : Route `/dashboard` n'existe pas ou est protégée

**Solution** :
- Vérifiez que la route existe dans votre router
- Vérifiez que le composant `ProtectedRoute` fonctionne
- Modifiez `redirectTo` dans AuthModal.tsx si nécessaire

---

## 🔐 Sécurité et Bonnes Pratiques

### ✅ À faire

1. **Activer RLS** (Row Level Security) sur toutes les tables publiques
2. **Ne JAMAIS commit** le fichier `.env` dans Git
3. **Utiliser HTTPS** en production (Vercel le fait automatiquement)
4. **Valider les emails** en production (activer email confirmation)
5. **Limiter les tentatives de connexion** (rate limiting)

### ❌ À éviter

1. ❌ Ne pas exposer la `service_role_key` côté client
2. ❌ Ne pas stocker de mots de passe en clair
3. ❌ Ne pas désactiver la confirmation d'email en production
4. ❌ Ne pas utiliser `http://` en production (toujours HTTPS)

---

## 📝 Code Modifié

### Fichiers mis à jour

1. **src/components/landing/AuthModal.tsx**
   - ✅ Intégration Supabase Auth
   - ✅ Connexion Google OAuth
   - ✅ Inscription Email/Password
   - ✅ Connexion Email/Password
   - ✅ Gestion des erreurs
   - ✅ États de chargement
   - ✅ Messages de succès/erreur

### Fonctions principales

```typescript
// Inscription
const { data, error } = await supabase.auth.signUp({
  email: formData.email,
  password: formData.password,
  options: {
    data: {
      first_name: formData.firstName,
      last_name: formData.lastName,
      full_name: `${formData.firstName} ${formData.lastName}`,
    },
  },
});

// Connexion
const { data, error } = await supabase.auth.signInWithPassword({
  email: formData.email,
  password: formData.password,
});

// Google OAuth
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: "google",
  options: {
    redirectTo: `${window.location.origin}/dashboard`,
  },
});
```

---

## 🚀 Prochaines Étapes

### Fonctionnalités à implémenter

1. **Récupération de mot de passe**
   ```typescript
   await supabase.auth.resetPasswordForEmail(email);
   ```

2. **Déconnexion**
   ```typescript
   await supabase.auth.signOut();
   ```

3. **Vérifier l'utilisateur connecté**
   ```typescript
   const { data: { user } } = await supabase.auth.getUser();
   ```

4. **Écouter les changements d'auth**
   ```typescript
   supabase.auth.onAuthStateChange((event, session) => {
     console.log(event, session);
   });
   ```

5. **Mettre à jour le profil**
   ```typescript
   await supabase.auth.updateUser({
     data: { first_name: "Nouveau prénom" }
   });
   ```

---

## 📚 Ressources

### Documentation officielle

- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Supabase Auth with Google](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Google OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)

### Tutoriels

- [Video: Supabase Auth in 6 minutes](https://www.youtube.com/watch?v=6ow_jW4epf8)
- [Guide: Social Login with Supabase](https://supabase.com/docs/guides/auth/social-login)

---

## ✅ Checklist Finale

Avant de déployer en production :

- [ ] Google OAuth configuré et testé
- [ ] Email/Password signup testé
- [ ] Confirmation d'email activée
- [ ] Variables d'environnement configurées sur Vercel
- [ ] RLS activé sur les tables publiques
- [ ] Politiques de sécurité créées
- [ ] Redirections testées
- [ ] Messages d'erreur en français (ou multilingues)
- [ ] Gestion de session implémentée
- [ ] Déconnexion fonctionnelle

---

**Date de dernière mise à jour** : 11 novembre 2025
**Version** : 1.0
**Auteur** : Claude Code

🎉 **Votre système d'authentification est maintenant prêt !**
