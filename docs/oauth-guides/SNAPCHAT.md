# Guide d'Intégration Snapchat

## Vue d'ensemble

Snapchat propose une API pour les entreprises et créateurs via le **Snapchat Business Manager**. L'API permet de publier des Snaps sur les profils publics et Stories.

**Niveau de Difficulté**: ⭐⭐⭐⭐ Difficile
**Temps d'Intégration Estimé**: 10-15 heures
**Prérequis**: Compte Business + Validation stricte

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte Snapchat personnel actif
- ✅ Un compte Snapchat Business (gratuit)
- ✅ Profil public vérifié (recommandé)
- ✅ Accès à Snapchat Business Manager

### 1.2 Créer un Compte Snapchat

Si vous n'avez pas de compte:

1. Téléchargez l'app Snapchat (iOS/Android)
2. Créez un compte avec email ou téléphone
3. Configurez votre profil

### 1.3 Créer un Compte Business

1. Allez sur [business.snapchat.com](https://business.snapchat.com)
2. Cliquez sur **"Get Started"**
3. Connectez-vous avec votre compte Snapchat
4. Remplissez les informations:
   - **Business Name**: `BasiraPublishing`
   - **Business Email**: Votre email professionnel
   - **Country**: Sélectionnez votre pays
5. Acceptez les conditions d'utilisation

**⏱️ Temps de création**: Instantané

---

## Étape 2: Créer une Application Snap Kit

### 2.1 Accéder au Snap Kit Portal

1. Allez sur [kit.snapchat.com](https://kit.snapchat.com/)
2. Connectez-vous avec votre compte Snapchat Business
3. Cliquez sur **"Create App"**

### 2.2 Configurer l'Application

**App Name**:
```
BasiraPublishing
```

**Snap Kit Products** - Sélectionnez:
- ✅ **Creative Kit** (pour publier du contenu)
- ✅ **Login Kit** (pour l'authentification)

**Organization**:
- Sélectionnez ou créez votre organisation

**Development Team**:
- Ajoutez les emails des développeurs autorisés

Cliquez sur **"Create App"**

### 2.3 Configuration OAuth

1. Dans votre app, allez dans **"OAuth & Permissions"**
2. **Redirect URIs**:
   ```
   http://localhost:5173/oauth/callback
   https://votredomaine.com/oauth/callback
   https://votredomaine.vercel.app/oauth/callback
   ```

3. **Permissions** - Demandez:
   - `snapchat_username` - Nom d'utilisateur
   - `https://auth.snapchat.com/oauth2/api/user.display_name` - Nom affiché
   - `https://auth.snapchat.com/oauth2/api/user.bitmoji.avatar` - Avatar

### 2.4 Récupérer les Credentials

Dans **"OAuth"**:
- **OAuth2 Client ID**: `1234567890abcdef`
- **OAuth2 Client Secret**: `xxxxxxxxxxxxxxxx`

**💾 Copiez et sauvegardez ces valeurs!**

---

## Étape 3: Demander l'Accès à l'API Creative Kit

### 3.1 Remplir le Formulaire de Demande

⚠️ **Important**: L'accès à Creative Kit (pour publier) nécessite une **validation manuelle** par Snapchat.

1. Dans votre app, allez dans **"Creative Kit"**
2. Cliquez sur **"Request Access"**
3. Remplissez le formulaire détaillé:

   **Use Case**:
   ```
   BasiraPublishing is a social media management platform that helps content
   creators and businesses schedule and publish content across multiple social
   networks including Snapchat. We need Creative Kit access to enable our users
   to post Snaps and Stories to their Snapchat accounts directly from our
   application.
   ```

   **Target Audience**:
   ```
   Content creators, influencers, social media managers, and businesses who
   manage multiple social media accounts.
   ```

   **Expected Volume**:
   ```
   We expect approximately 100-500 posts per day across all users during initial
   launch, growing to 1000-5000 posts per day as we scale.
   ```

4. Soumettez la demande

**⏱️ Temps d'approbation**: 2-4 semaines (parfois plus)

---

## Étape 4: Configuration OAuth dans le Projet

### 4.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# Snapchat OAuth
VITE_SNAPCHAT_CLIENT_ID=votre_client_id_snapchat
VITE_SNAPCHAT_CLIENT_SECRET=votre_client_secret_snapchat

# URL de base
VITE_APP_URL=http://localhost:5173
```

### 4.2 Vérifier la Configuration OAuth

Le fichier `src/config/oauth.ts` contient déjà la configuration Snapchat:

```typescript
export const snapchatConfig: OAuthConfig = {
  clientId: import.meta.env.VITE_SNAPCHAT_CLIENT_ID || '',
  clientSecret: import.meta.env.VITE_SNAPCHAT_CLIENT_SECRET || '',
  redirectUri: getRedirectUri('snapchat'),
  authorizationUrl: 'https://accounts.snapchat.com/accounts/oauth2/auth',
  tokenUrl: 'https://accounts.snapchat.com/accounts/oauth2/token',
  scopes: [
    'https://auth.snapchat.com/oauth2/api/user.display_name',
    'https://auth.snapchat.com/oauth2/api/user.bitmoji.avatar'
  ],
  responseType: 'code'
};
```

---

## Étape 5: Implémenter le Publisher Snapchat

### 5.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/SnapchatPublisher.ts`:

```typescript
/**
 * Service de publication Snapchat
 * Permet de publier des Snaps via Creative Kit
 *
 * ⚠️ Snapchat:
 * - API très limitée (en beta)
 * - Nécessite validation stricte
 * - Principalement pour partage, pas publication directe
 * - Mobile-first (SDK natif recommandé)
 */

import { logger } from '../../utils/logger';

export interface SnapContent {
  mediaUrl: string;          // URL de l'image ou vidéo
  caption?: string;          // Légende (optionnel)
  stickerUrl?: string;       // URL d'un sticker à ajouter
}

export interface PublishResult {
  success: boolean;
  error?: string;
  shareUrl?: string;
}

export interface UserProfile {
  displayName: string;
  bitmojiAvatarUrl: string;
  externalId: string;
}

/**
 * Service de publication Snapchat
 *
 * ⚠️ IMPORTANT: L'API Snapchat pour publier du contenu est très limitée.
 * Creative Kit fonctionne principalement en mode "partage" où l'utilisateur
 * doit confirmer manuellement dans l'app Snapchat.
 *
 * Pour une intégration complète, il faut:
 * 1. Utiliser les SDK natifs (iOS/Android)
 * 2. Obtenir l'accès à Snap Publisher (très restreint)
 * 3. Utiliser Snapchat Ads API (pour les publicités uniquement)
 */
export class SnapchatPublisher {
  private readonly baseUrl = 'https://kit.snapchat.com/v1';

  /**
   * Partage un Snap via Creative Kit
   *
   * ⚠️ Note: Cette méthode prépare le contenu mais nécessite
   * une confirmation dans l'app Snapchat. Pas de publication automatique.
   */
  async shareSnap(
    accessToken: string,
    content: SnapContent
  ): PublishResult {
    try {
      logger.info('Preparing Snap for sharing', {
        hasCaption: !!content.caption
      });

      // Validation
      const validation = this.validateSnap(content);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Creative Kit nécessite l'ouverture de l'app Snapchat
      // avec des paramètres spécifiques (Deep Link)

      const shareUrl = this.buildDeepLink(content);

      logger.info('Snap share URL generated', { shareUrl });

      return {
        success: true,
        shareUrl
      };
    } catch (error) {
      logger.error('Error sharing Snap', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Construit un deep link pour ouvrir Snapchat avec le contenu
   */
  private buildDeepLink(content: SnapContent): string {
    const params = new URLSearchParams({
      media_url: content.mediaUrl
    });

    if (content.caption) {
      params.append('caption', content.caption);
    }

    if (content.stickerUrl) {
      params.append('sticker_url', content.stickerUrl);
    }

    return `snapchat://creativekit/share?${params.toString()}`;
  }

  /**
   * Récupère le profil utilisateur Snapchat
   */
  async getUserProfile(accessToken: string): Promise<UserProfile> {
    try {
      const response = await fetch(
        'https://kit.snapchat.com/v1/me?query={displayName,bitmoji{avatar},externalId}',
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`
          }
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Impossible de récupérer le profil');
      }

      const data = await response.json();

      return {
        displayName: data.data.me.displayName,
        bitmojiAvatarUrl: data.data.me.bitmoji.avatar,
        externalId: data.data.me.externalId
      };
    } catch (error) {
      logger.error('Error fetching Snapchat profile', error);
      throw error;
    }
  }

  /**
   * Valide un Snap avant partage
   */
  validateSnap(content: SnapContent): { isValid: boolean; error?: string } {
    // Media URL requis
    if (!content.mediaUrl) {
      return {
        isValid: false,
        error: 'Une image ou vidéo est requise'
      };
    }

    // Vérifier que l'URL est valide
    try {
      new URL(content.mediaUrl);
    } catch {
      return {
        isValid: false,
        error: 'L\'URL du média n\'est pas valide'
      };
    }

    return { isValid: true };
  }

  /**
   * Valide une image pour Snapchat
   */
  validateImage(imageFile: File): { isValid: boolean; error?: string } {
    // Formats acceptés
    const validFormats = ['image/jpeg', 'image/png'];
    if (!validFormats.includes(imageFile.type)) {
      return {
        isValid: false,
        error: 'Format image non supporté. Utilisez JPG ou PNG.'
      };
    }

    // Taille max: 5 MB (estimation)
    const maxSize = 5 * 1024 * 1024;
    if (imageFile.size > maxSize) {
      return {
        isValid: false,
        error: 'Image trop volumineuse. Maximum 5 Mo.'
      };
    }

    return { isValid: true };
  }
}
```

---

## Étape 6: Limitations et Alternatives

### 6.1 Limitations de l'API Web

⚠️ **Problème majeur**: L'API Snapchat **ne permet PAS de publication automatique** depuis une application web.

**Ce qui est possible**:
- ✅ Authentification OAuth
- ✅ Récupération du profil
- ✅ Partage via deep link (ouvre l'app avec contenu pré-rempli)

**Ce qui n'est PAS possible**:
- ❌ Publication automatique sans intervention utilisateur
- ❌ Planification de posts
- ❌ Upload direct de Snaps

### 6.2 Alternatives

**Option 1: Deep Link (Recommandé pour Web)**
```typescript
// Ouvre Snapchat avec le contenu pré-rempli
// L'utilisateur doit confirmer manuellement
window.location.href = `snapchat://creativekit/share?media_url=${imageUrl}`;
```

**Option 2: SDK Mobile Natif**
- Utiliser Snap Kit SDK pour iOS/Android
- Permet une meilleure intégration
- Toujours nécessite confirmation utilisateur

**Option 3: Snap Publisher API**
- API professionnelle très limitée
- Réservée aux partenaires vérifiés
- Difficile d'obtenir l'accès

**Option 4: Notification + Manuel**
```typescript
// Notifier l'utilisateur qu'il doit publier manuellement
alert('Votre Snap est prêt! Ouvrez Snapchat pour publier.');
```

---

## Étape 7: Intégration Réaliste

### 7.1 Workflow Recommandé

Étant donné les limitations, voici le workflow réaliste:

```typescript
async function handleSnapchatShare() {
  try {
    // 1. Upload l'image vers storage
    const imageUrl = await uploadImageToStorage(selectedImage);

    // 2. Sauvegarder dans la base de données (draft)
    await saveDraftSnap({
      imageUrl,
      caption: snapCaption,
      platform: 'snapchat',
      status: 'pending_manual'
    });

    // 3. Générer le deep link
    const deepLink = `snapchat://creativekit/share?media_url=${encodeURIComponent(imageUrl)}&caption=${encodeURIComponent(snapCaption)}`;

    // 4. Afficher les instructions à l'utilisateur
    showSnapchatInstructions(deepLink, imageUrl);

  } catch (error) {
    console.error('Erreur préparation Snap:', error);
  }
}

function showSnapchatInstructions(deepLink: string, imageUrl: string) {
  // Afficher un modal avec instructions
  return (
    <Modal>
      <h2>Publier sur Snapchat</h2>
      <p>Votre Snap est prêt! Suivez ces étapes:</p>

      <ol>
        <li>Cliquez sur le bouton ci-dessous pour ouvrir Snapchat</li>
        <li>Vérifiez le contenu dans l'app Snapchat</li>
        <li>Ajoutez des stickers ou texte si souhaité</li>
        <li>Cliquez sur "Envoyer" dans Snapchat</li>
      </ol>

      <img src={imageUrl} alt="Preview" className="w-full max-w-sm" />

      <button onClick={() => window.location.href = deepLink}>
        Ouvrir Snapchat
      </button>

      <p className="text-sm text-muted-foreground">
        ⚠️ Note: Vous devrez confirmer manuellement dans l'app Snapchat.
        La publication automatique n'est pas supportée par Snapchat.
      </p>
    </Modal>
  );
}
```

### 7.2 UI avec Instructions Claires

```typescript
function SnapchatPublishPage() {
  return (
    <div className="space-y-4">
      <div className="bg-yellow-100 dark:bg-yellow-900 p-4 rounded-lg">
        <h3 className="font-semibold">⚠️ À propos de Snapchat</h3>
        <p className="text-sm mt-2">
          Snapchat ne permet pas la publication automatique depuis une application web.
          Nous préparerons votre Snap, puis vous devrez confirmer manuellement dans
          l'application Snapchat.
        </p>
      </div>

      {/* Formulaire de création */}
      <SnapForm />

      <button onClick={handleSnapchatShare} className="btn-primary">
        Préparer le Snap
      </button>
    </div>
  );
}
```

---

## Étape 8: Contraintes et Limites

### 8.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Publication automatique** | ❌ Non supportée |
| **Taille image** | Max 5 Mo (estimation) |
| **Formats image** | JPG, PNG |
| **Durée vidéo** | Max 10 secondes (Snap standard) |
| **API publique** | Très limitée |

### 8.2 Comparaison avec Autres Plateformes

| Plateforme | Publication Auto | API Publique |
|------------|------------------|--------------|
| Instagram | ✅ Oui | ✅ Complète |
| TikTok | ✅ Oui | ✅ Complète |
| **Snapchat** | ❌ Non | ❌ Limitée |
| YouTube | ✅ Oui | ✅ Complète |

---

## Étape 9: Troubleshooting

### Erreur: "Deep link not working"

**Cause**: Snapchat app non installée ou deep link mal formé

**Solution**:
```typescript
// Détecter si Snapchat est installé
function isSnapchatInstalled(): boolean {
  // Sur mobile web uniquement
  return /Snapchat/i.test(navigator.userAgent);
}

// Fallback si l'app n'est pas installée
if (!isSnapchatInstalled()) {
  alert('Veuillez installer l\'application Snapchat');
  window.location.href = 'https://www.snapchat.com/download';
}
```

### Erreur: "Image not loading in Snapchat"

**Cause**: URL de l'image non accessible

**Solution**:
- S'assurer que l'image est en HTTPS
- Vérifier que l'URL est accessible publiquement
- Tester l'URL dans un navigateur

### L'utilisateur ne voit pas son contenu dans Snapchat

**Cause**: Deep link parameters incorrects

**Solution**:
- Vérifier l'encoding des paramètres URL
- Utiliser `encodeURIComponent()` pour tous les paramètres
- Tester avec des URLs courtes d'abord

---

## Résumé

### Ce qui Fonctionne

✅ Authentification OAuth
✅ Récupération du profil utilisateur
✅ Préparation du contenu (upload, preview)
✅ Deep link vers Snapchat app
✅ Instructions utilisateur claires

### Ce qui NE Fonctionne PAS

❌ Publication automatique sans intervention
❌ Planification de Snaps
❌ API complète de publication
❌ Statistiques détaillées
❌ Gestion de Stories programmatique

### Recommandation

**Pour BasiraPublishing**, je recommande:

1. **Implémentez le workflow manuel** (deep link + instructions)
2. **Soyez transparent** avec les utilisateurs sur les limitations
3. **Priorisez les autres plateformes** (Instagram, TikTok, etc.) qui ont des APIs complètes
4. **Considérez Snapchat comme "bonus"** plutôt que fonctionnalité principale

---

## Checklist Simplifiée

### Configuration
- [ ] Compte Snapchat créé
- [ ] Compte Business créé
- [ ] Application Snap Kit créée
- [ ] OAuth configuré
- [ ] Credentials récupérés (même si peu utilisés)

### Développement
- [ ] `SnapchatPublisher.ts` créé (version limitée)
- [ ] Deep link generator implémenté
- [ ] UI avec instructions claires
- [ ] Workflow manuel documenté
- [ ] Messages d'avertissement ajoutés

### Tests
- [ ] Test du deep link sur mobile
- [ ] Test de l'ouverture de l'app Snapchat
- [ ] Vérification du pré-remplissage du contenu
- [ ] Test de l'expérience utilisateur complète

---

## Conclusion

**⚠️ Recommandation finale**: Snapchat est la plateforme la **plus difficile** à intégrer de toutes les 12. L'API est extrêmement limitée pour les applications tierces.

**Alternatives suggérées**:
1. **Marquer comme "Intégration Limitée"** dans votre app
2. **Expliquer les limitations** clairement aux utilisateurs
3. **Fournir un workflow assisté** plutôt qu'automatique
4. **Revenir sur Snapchat plus tard** si l'API s'améliore

**Temps estimé pour Snapchat**: 10-15 heures (incluant recherche et limitations)
**Complexité**: ⭐⭐⭐⭐ Difficile (API très limitée)

---

## Prochaine et Dernière Étape

Passez à **WhatsApp Business** (Dernier guide: `docs/oauth-guides/WHATSAPP.md`)

---

**📚 Ressources Officielles**:
- [Snap Kit Documentation](https://kit.snapchat.com/docs)
- [Creative Kit](https://kit.snapchat.com/docs/creative-kit)
- [Login Kit](https://kit.snapchat.com/docs/login-kit)
- [Snap Publisher](https://businesshelp.snapchat.com/s/article/snap-publisher) (limité)
