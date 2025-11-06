# 🔧 FIX: Erreur RLS Facebook OAuth

## 🚨 Problème Actuel

**Erreur console:**
```javascript
Error storing tokens:
{
  code: '42501',
  message: 'new row violates row-level security policy for table "social_connections"'
}
```

**Symptôme:** Le flux OAuth Facebook fonctionne jusqu'à l'étape de stockage des tokens, mais échoue au moment de sauvegarder dans Supabase.

**Cause:** Les politiques **Row Level Security (RLS)** de Supabase bloquent l'insertion car il n'y a pas d'utilisateur authentifié associé.

---

## ✅ SOLUTION RAPIDE (Test)

Pour tester immédiatement l'OAuth Facebook, suivez ces étapes:

### Étape 1: Ouvrir Supabase Dashboard

1. Allez sur [https://supabase.com](https://supabase.com)
2. Connectez-vous à votre projet
3. URL du projet: `https://cyyahmwjvfnyqjbekaom.supabase.co`

### Étape 2: Ouvrir SQL Editor

1. Dans le menu latéral, cliquez sur **SQL Editor**
2. Cliquez sur **New Query**

### Étape 3: Désactiver RLS Temporairement

Copiez et collez cette commande SQL:

```sql
-- Désactiver RLS pour permettre les insertions OAuth
ALTER TABLE social_connections DISABLE ROW LEVEL SECURITY;

-- Vérifier que c'est désactivé
SELECT
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename = 'social_connections';
```

### Étape 4: Exécuter la Requête

1. Cliquez sur **Run** (ou appuyez sur `Ctrl+Enter`)
2. Vérifiez que le résultat affiche:
   ```
   tablename           | rowsecurity
   --------------------|------------
   social_connections  | false
   ```

### Étape 5: Retester l'OAuth Facebook

1. Retournez sur l'application: [https://basira-publishing.vercel.app](https://basira-publishing.vercel.app)
2. Ouvrez une fenêtre incognito (pour être sûr)
3. Allez sur la page **Comptes**
4. Cliquez sur **Connecter** pour Facebook
5. Autorisez sur Facebook
6. **Cette fois, le stockage devrait fonctionner!** ✅

---

## 🔍 Vérifier le Succès

### Dans la Console Navigateur

Après autorisation, vous devriez voir:

```javascript
[OAuth Callback] State validation: {...}
Exchanging code for tokens on facebook
Storing tokens for facebook
// ✅ PAS d'erreur "Error storing tokens"
```

### Dans Supabase

Vérifiez que la connexion est sauvegardée:

1. Allez dans **Table Editor**
2. Ouvrez la table `social_connections`
3. Vous devriez voir une ligne avec:
   - **platform:** `facebook`
   - **username:** Votre nom Facebook
   - **connected:** `true`
   - **access_token:** Un long token

---

## 🎯 SOLUTION COMPLÈTE (Production)

⚠️ **Désactiver RLS est OK pour tester, mais PAS pour la production!**

Pour une vraie application multi-utilisateurs, vous aurez besoin de:

### Option A: Politiques RLS Permissives (MVP/Démo)

Si vous voulez garder RLS mais permettre toutes les opérations:

```sql
-- Activer RLS
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;

-- Créer des politiques permissives
CREATE POLICY "Allow all operations"
  ON social_connections
  FOR ALL
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);
```

**Avantages:**
- RLS est activé (bonne pratique)
- Fonctionne pour OAuth
- Facile à implémenter

**Inconvénients:**
- Tous les utilisateurs voient TOUTES les connexions
- Pas sécurisé pour multi-utilisateurs
- OK pour demo/prototype uniquement

### Option B: Authentification + RLS par Utilisateur (Recommandé)

Pour une vraie application sécurisée:

#### 1. Ajouter l'authentification Supabase

**Frontend:** Ajouter Supabase Auth

```typescript
// src/contexts/AuthContext.tsx
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { User } from '@supabase/supabase-js';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Récupérer la session au chargement
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Écouter les changements d'auth
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });
    if (error) throw error;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
```

#### 2. Modifier la table pour supporter user_id

```sql
-- Ajouter la colonne user_id
ALTER TABLE social_connections
ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE;

-- Créer un index pour les requêtes rapides
CREATE INDEX IF NOT EXISTS idx_social_connections_user_id
ON social_connections(user_id);
```

#### 3. Créer des politiques RLS sécurisées

```sql
-- Activer RLS
ALTER TABLE social_connections ENABLE ROW LEVEL SECURITY;

-- Supprimer les anciennes politiques
DROP POLICY IF EXISTS "Users can view own connections" ON social_connections;
DROP POLICY IF EXISTS "Users can insert own connections" ON social_connections;
DROP POLICY IF EXISTS "Users can update own connections" ON social_connections;
DROP POLICY IF EXISTS "Users can delete own connections" ON social_connections;

-- Politiques basées sur user_id
CREATE POLICY "Users can view own connections"
  ON social_connections
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own connections"
  ON social_connections
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own connections"
  ON social_connections
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own connections"
  ON social_connections
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);
```

#### 4. Modifier OAuthManager pour inclure user_id

```typescript
// src/services/oauth/OAuthManager.ts
async storeTokens(
  platform: SocialPlatform,
  username: string,
  tokens: OAuthTokens
): Promise<SocialAccount | null> {
  try {
    // Récupérer l'utilisateur authentifié
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      console.error('User not authenticated');
      return null;
    }

    // Check if account already exists
    const { data: existing } = await supabase
      .from('social_connections')
      .select('id')
      .eq('platform', platform)
      .eq('user_id', user.id)  // ✅ Ajouter user_id
      .maybeSingle();

    const accountData = {
      platform: platform,
      username: username,
      user_id: user.id,  // ✅ Ajouter user_id
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expires_at: tokens.expires_at ? new Date(tokens.expires_at * 1000).toISOString() : null,
      connected: true,
      last_sync_at: new Date().toISOString(),
    };

    let data, error;

    if (existing) {
      const result = await supabase
        .from('social_connections')
        .update(accountData)
        .eq('platform', platform)
        .eq('user_id', user.id)  // ✅ Ajouter user_id
        .select()
        .single();
      data = result.data;
      error = result.error;
    } else {
      const result = await supabase
        .from('social_connections')
        .insert(accountData)
        .select()
        .single();
      data = result.data;
      error = result.error;
    }

    if (error) {
      console.error('Error storing tokens:', error);
      return null;
    }

    return data as SocialAccount;
  } catch (err) {
    console.error('Error in storeTokens:', err);
    return null;
  }
}
```

---

## 📋 Plan d'Action Recommandé

### Phase 1: TEST IMMÉDIAT (Aujourd'hui)
✅ **Action:** Désactiver RLS avec le SQL ci-dessus
✅ **Objectif:** Vérifier que l'OAuth fonctionne de bout en bout
✅ **Durée:** 5 minutes

### Phase 2: MVP/DÉMO (Cette semaine)
- [ ] Implémenter les politiques permissives (Option A)
- [ ] Ou garder RLS désactivé si c'est juste une démo
- [ ] Tester toutes les fonctionnalités OAuth

### Phase 3: PRODUCTION (Futur)
- [ ] Implémenter Supabase Auth (Option B)
- [ ] Ajouter la colonne `user_id`
- [ ] Créer les politiques RLS sécurisées
- [ ] Migrer les données existantes
- [ ] Implémenter le chiffrement des tokens (voir `supabase/DEPLOYMENT-GUIDE.md`)

---

## 🧪 Tests de Validation

Après avoir désactivé RLS, testez:

### Test 1: Connexion Facebook
- [ ] Redirection vers Facebook fonctionne
- [ ] Autorisation accordée
- [ ] Retour callback réussit
- [ ] Message "Connexion réussie!" s'affiche
- [ ] Pas d'erreur dans la console
- [ ] Compte Facebook visible dans la liste

### Test 2: Vérification Supabase
```sql
-- Vérifier que les données sont sauvegardées
SELECT
  platform,
  username,
  connected,
  last_sync_at,
  CASE
    WHEN access_token IS NOT NULL THEN '✅ Has token'
    ELSE '❌ No token'
  END AS token_status
FROM social_connections
WHERE platform = 'facebook';
```

### Test 3: Reconnexion
- [ ] Se déconnecter de Facebook dans l'app
- [ ] Se reconnecter
- [ ] La ligne existante est mise à jour (pas de duplication)

---

## 📚 Fichiers de Référence

- **SQL Fix:** `supabase/fix_rls_facebook.sql` - Toutes les options SQL
- **Deployment Guide:** `supabase/DEPLOYMENT-GUIDE.md` - Guide complet sécurité
- **OAuth Manager:** `src/services/oauth/OAuthManager.ts` - Code de stockage tokens
- **Test Guide:** `FACEBOOK_OAUTH_TEST_GUIDE.md` - Guide de test complet

---

## ❓ FAQ

**Q: Est-ce dangereux de désactiver RLS?**
A: Pour un test local ou une démo, c'est OK. Pour une production multi-utilisateurs, il faut implémenter l'Option B avec user_id.

**Q: Combien de temps pour implémenter l'authentification?**
A: Environ 2-4 heures pour une implémentation basique avec Supabase Auth.

**Q: Puis-je utiliser l'Option A (politiques permissives) en production?**
A: Seulement si c'est une application mono-utilisateur. Sinon, tous les utilisateurs verront les connexions de tout le monde.

**Q: Que se passe-t-il avec les données existantes après avoir ajouté user_id?**
A: Il faudra soit:
- Assigner un user_id par défaut aux anciennes lignes
- Supprimer les anciennes données et reconnecter les comptes
- Utiliser une migration SQL pour associer intelligemment les données

---

## ✅ Checklist Finale

Avant de considérer le problème résolu:

- [ ] RLS désactivé dans Supabase (pour test)
- [ ] OAuth Facebook fonctionne de bout en bout
- [ ] Tokens sauvegardés dans Supabase
- [ ] Compte Facebook visible dans l'app
- [ ] Pas d'erreur 42501 dans la console
- [ ] Décision prise pour Phase 2 (Option A ou B)
- [ ] Documentation lue et comprise

---

**🎯 Prochaine étape: Exécutez le SQL dans Supabase Dashboard pour désactiver RLS et retestez!**
