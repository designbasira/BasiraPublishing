# Guide d'Intégration Telegram

## Vue d'ensemble

Telegram propose une API Bot pour envoyer des messages, images, vidéos et documents via des bots. Contrairement aux autres plateformes, Telegram n'utilise **pas OAuth** mais un système de **Bot Token**.

**Niveau de Difficulté**: ⭐ Très Facile
**Temps d'Intégration Estimé**: 2-3 heures
**Prérequis**: Compte Telegram

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte Telegram (gratuit)
- ✅ L'application Telegram (mobile ou desktop)

### 1.2 Installer Telegram

Si vous n'avez pas Telegram:

1. Téléchargez depuis:
   - iOS: [App Store](https://apps.apple.com/app/telegram-messenger/id686449807)
   - Android: [Play Store](https://play.google.com/store/apps/details?id=org.telegram.messenger)
   - Desktop: [telegram.org/desktop](https://desktop.telegram.org/)

2. Créez un compte avec votre numéro de téléphone

---

## Étape 2: Créer un Bot Telegram

### 2.1 Trouver BotFather

**BotFather** est le bot officiel de Telegram pour créer et gérer des bots.

1. Ouvrez Telegram
2. Recherchez `@BotFather` dans la barre de recherche
3. Cliquez sur **@BotFather** (avec le badge vérifié ✓)
4. Cliquez sur **"Start"** ou envoyez `/start`

### 2.2 Créer le Bot

1. Envoyez la commande:
   ```
   /newbot
   ```

2. BotFather demande: **"Alright, a new bot. How are we going to call it? Please choose a name for your bot."**

   Répondez:
   ```
   BasiraPublishing Bot
   ```

3. BotFather demande: **"Good. Now let's choose a username for your bot. It must end in `bot`."**

   Répondez (le nom doit être unique):
   ```
   basira_publishing_bot
   ```

4. BotFather répond avec les informations du bot:
   ```
   Done! Congratulations on your new bot.

   You will find it at t.me/basira_publishing_bot

   Use this token to access the HTTP API:
   1234567890:ABCdefGHIjklMNOpqrsTUVwxyz123456789

   Keep your token secure and store it safely.
   ```

**💾 Copiez et sauvegardez le token!**

---

## Étape 3: Configurer le Bot

### 3.1 Personnaliser le Bot (Optionnel)

Avec BotFather, vous pouvez personnaliser:

**Description**:
```
/setdescription
```
Puis sélectionnez votre bot et envoyez:
```
Bot de publication automatique pour BasiraPublishing. Publiez du contenu sur votre chaîne Telegram facilement.
```

**Photo de profil**:
```
/setuserpic
```
Puis sélectionnez votre bot et envoyez une image.

**À propos** (courte description):
```
/setabouttext
```
```
Bot de gestion de contenu pour Telegram
```

### 3.2 Créer un Canal ou Groupe (Destination des Posts)

Pour publier via le bot, vous avez besoin d'un **canal** ou **groupe**:

**Créer un canal**:
1. Dans Telegram, cliquez sur **"Menu" (☰) > "Nouveau canal"**
2. Nom du canal: `BasiraPublishing Channel`
3. Description: `Canal de test pour BasiraPublishing`
4. Choisissez **Public** ou **Privé**
5. Cliquez sur **"Créer"**

**Ajouter le bot comme administrateur**:
1. Ouvrez le canal créé
2. Cliquez sur le nom du canal (en haut)
3. Cliquez sur **"Administrateurs"**
4. Cliquez sur **"Ajouter un administrateur"**
5. Recherchez votre bot (`@basira_publishing_bot`)
6. Donnez-lui les permissions:
   - ✅ **Publier des messages**
   - ✅ **Modifier les messages des autres**
   - (Désactivez les autres si non nécessaire)
7. Cliquez sur **"Enregistrer"**

### 3.3 Récupérer l'ID du Canal

Pour publier, vous avez besoin de l'ID du canal:

**Méthode 1: Via le bot**
1. Envoyez n'importe quel message dans le canal
2. Appelez l'API Telegram:
   ```
   https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates
   ```
3. Cherchez `"chat":{"id":-1001234567890}`
4. L'ID est: `-1001234567890`

**Méthode 2: Via le username**
- Si le canal est public avec username `@basira_channel`, utilisez: `@basira_channel`

---

## Étape 4: Configuration dans le Projet

### 4.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# Telegram Bot
VITE_TELEGRAM_BOT_TOKEN=1234567890:ABCdefGHIjklMNOpqrsTUVwxyz123456789

# URL de base
VITE_APP_URL=http://localhost:5173
```

**⚠️ Important**: Contrairement aux autres plateformes, Telegram n'utilise PAS OAuth. Le bot token est suffisant.

### 4.2 Configuration sans OAuth

Telegram est différent - pas d'OAuth, juste un bot token partagé:

```typescript
// src/config/telegram.ts (nouveau fichier)
export interface TelegramConfig {
  botToken: string;
}

export const telegramConfig: TelegramConfig = {
  botToken: import.meta.env.VITE_TELEGRAM_BOT_TOKEN || ''
};
```

---

## Étape 5: Implémenter le Publisher Telegram

### 5.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/TelegramPublisher.ts`:

```typescript
/**
 * Service de publication Telegram
 * Permet d'envoyer des messages, images et vidéos via un bot
 *
 * ⚠️ Telegram:
 * - Pas d'OAuth, utilise un bot token
 * - Le bot doit être administrateur du canal/groupe
 */

import { logger } from '../../utils/logger';

export interface MessageContent {
  chatId: string;           // ID du canal/groupe ou @username
  text: string;             // Texte du message (max 4096 caractères)
  parseMode?: 'Markdown' | 'HTML';
  disableWebPagePreview?: boolean;
  disableNotification?: boolean;
}

export interface PhotoContent {
  chatId: string;
  photo: string;            // URL de la photo ou file_id
  caption?: string;         // Légende (max 1024 caractères)
  parseMode?: 'Markdown' | 'HTML';
}

export interface VideoContent {
  chatId: string;
  video: string;            // URL de la vidéo ou file_id
  caption?: string;
  duration?: number;
  width?: number;
  height?: number;
}

export interface PublishResult {
  success: boolean;
  messageId?: number;
  error?: string;
}

export interface BotInfo {
  id: number;
  isBot: boolean;
  firstName: string;
  username: string;
  canJoinGroups: boolean;
  canReadAllGroupMessages: boolean;
}

/**
 * Service de publication Telegram
 */
export class TelegramPublisher {
  private readonly baseUrl: string;

  constructor(private botToken: string) {
    this.baseUrl = `https://api.telegram.org/bot${botToken}`;
  }

  /**
   * Envoie un message texte
   */
  async sendMessage(content: MessageContent): Promise<PublishResult> {
    try {
      logger.info('Sending Telegram message', {
        chatId: content.chatId,
        textLength: content.text.length
      });

      // Validation
      const validation = this.validateMessage(content);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      const response = await fetch(`${this.baseUrl}/sendMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: content.chatId,
          text: content.text,
          parse_mode: content.parseMode || 'HTML',
          disable_web_page_preview: content.disableWebPagePreview || false,
          disable_notification: content.disableNotification || false
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Échec de l\'envoi du message');
      }

      const data = await response.json();

      logger.info('Message sent successfully', {
        messageId: data.result.message_id
      });

      return {
        success: true,
        messageId: data.result.message_id
      };
    } catch (error) {
      logger.error('Error sending Telegram message', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Envoie une photo
   */
  async sendPhoto(content: PhotoContent): Promise<PublishResult> {
    try {
      logger.info('Sending Telegram photo', {
        chatId: content.chatId
      });

      const response = await fetch(`${this.baseUrl}/sendPhoto`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: content.chatId,
          photo: content.photo,
          caption: content.caption || '',
          parse_mode: content.parseMode || 'HTML'
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Échec de l\'envoi de la photo');
      }

      const data = await response.json();

      logger.info('Photo sent successfully', {
        messageId: data.result.message_id
      });

      return {
        success: true,
        messageId: data.result.message_id
      };
    } catch (error) {
      logger.error('Error sending photo', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Envoie une vidéo
   */
  async sendVideo(content: VideoContent): Promise<PublishResult> {
    try {
      logger.info('Sending Telegram video', {
        chatId: content.chatId
      });

      const response = await fetch(`${this.baseUrl}/sendVideo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: content.chatId,
          video: content.video,
          caption: content.caption || '',
          duration: content.duration,
          width: content.width,
          height: content.height
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Échec de l\'envoi de la vidéo');
      }

      const data = await response.json();

      logger.info('Video sent successfully', {
        messageId: data.result.message_id
      });

      return {
        success: true,
        messageId: data.result.message_id
      };
    } catch (error) {
      logger.error('Error sending video', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Envoie un document
   */
  async sendDocument(
    chatId: string,
    document: string,
    caption?: string
  ): Promise<PublishResult> {
    try {
      const response = await fetch(`${this.baseUrl}/sendDocument`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: chatId,
          document: document,
          caption: caption || ''
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Échec de l\'envoi du document');
      }

      const data = await response.json();

      return {
        success: true,
        messageId: data.result.message_id
      };
    } catch (error) {
      logger.error('Error sending document', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Récupère les informations du bot
   */
  async getBotInfo(): Promise<BotInfo> {
    try {
      const response = await fetch(`${this.baseUrl}/getMe`);

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Impossible de récupérer les infos du bot');
      }

      const data = await response.json();
      const bot = data.result;

      return {
        id: bot.id,
        isBot: bot.is_bot,
        firstName: bot.first_name,
        username: bot.username,
        canJoinGroups: bot.can_join_groups,
        canReadAllGroupMessages: bot.can_read_all_group_messages
      };
    } catch (error) {
      logger.error('Error fetching bot info', error);
      throw error;
    }
  }

  /**
   * Récupère les informations d'un chat
   */
  async getChatInfo(chatId: string): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}/getChat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: chatId
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Impossible de récupérer les infos du chat');
      }

      const data = await response.json();
      return data.result;
    } catch (error) {
      logger.error('Error fetching chat info', error);
      throw error;
    }
  }

  /**
   * Supprime un message
   */
  async deleteMessage(
    chatId: string,
    messageId: number
  ): Promise<boolean> {
    try {
      logger.info('Deleting Telegram message', { chatId, messageId });

      const response = await fetch(`${this.baseUrl}/deleteMessage`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId
        })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.description || 'Impossible de supprimer le message');
      }

      logger.info('Message deleted successfully');
      return true;
    } catch (error) {
      logger.error('Error deleting message', error);
      throw error;
    }
  }

  /**
   * Valide un message avant envoi
   */
  validateMessage(content: MessageContent): { isValid: boolean; error?: string } {
    // Chat ID requis
    if (!content.chatId) {
      return {
        isValid: false,
        error: 'L\'ID du canal/groupe est requis'
      };
    }

    // Texte requis
    if (!content.text || content.text.trim().length === 0) {
      return {
        isValid: false,
        error: 'Le message doit contenir du texte'
      };
    }

    // Limite de caractères
    if (content.text.length > 4096) {
      return {
        isValid: false,
        error: 'Le message ne peut pas dépasser 4096 caractères'
      };
    }

    return { isValid: true };
  }

  /**
   * Formate du texte en HTML pour Telegram
   */
  formatHTML(text: string): string {
    // Telegram supporte: <b>, <i>, <u>, <s>, <a>, <code>, <pre>
    return text
      .replace(/\*\*(.*?)\*\*/g, '<b>$1</b>')     // **gras**
      .replace(/\*(.*?)\*/g, '<i>$1</i>')          // *italique*
      .replace(/__(.*?)__/g, '<u>$1</u>')          // __souligné__
      .replace(/~~(.*?)~~/g, '<s>$1</s>')          // ~~barré~~
      .replace(/`(.*?)`/g, '<code>$1</code>');     // `code`
  }

  /**
   * Formate du texte en Markdown pour Telegram
   */
  formatMarkdown(text: string): string {
    // Telegram Markdown v2 nécessite d'échapper certains caractères
    const specialChars = ['_', '*', '[', ']', '(', ')', '~', '`', '>', '#', '+', '-', '=', '|', '{', '}', '.', '!'];

    let formatted = text;
    specialChars.forEach(char => {
      formatted = formatted.replace(new RegExp(`\\${char}`, 'g'), `\\${char}`);
    });

    return formatted;
  }
}
```

---

## Étape 6: Intégrer dans l'Application

### 6.1 Utiliser le Publisher

Dans `src/components/CreatePostPage.tsx`:

```typescript
import { TelegramPublisher } from '../services/publishers/TelegramPublisher';
import { telegramConfig } from '../config/telegram';

const telegramPublisher = new TelegramPublisher(telegramConfig.botToken);

async function handleTelegramPublish() {
  try {
    // 1. Récupérer la connexion Telegram (contient le chatId)
    const connection = await getSocialConnection('telegram');

    if (!connection || !connection.channel_id) {
      alert('Veuillez configurer votre canal Telegram');
      return;
    }

    const chatId = connection.channel_id; // Ex: "@basira_channel" ou "-1001234567890"

    // 2. Publier selon le type de contenu
    if (selectedImage) {
      // Upload de l'image vers storage public
      setStatus('Upload de l\'image...');
      const imageUrl = await uploadImageToStorage(selectedImage);

      // Envoyer la photo
      setStatus('Envoi sur Telegram...');
      const result = await telegramPublisher.sendPhoto({
        chatId: chatId,
        photo: imageUrl,
        caption: postContent,
        parseMode: 'HTML'
      });

      if (result.success) {
        alert(`Photo envoyée! Message ID: ${result.messageId}`);
      } else {
        alert(`Erreur: ${result.error}`);
      }
    } else if (selectedVideo) {
      // Upload de la vidéo
      const videoUrl = await uploadVideoToStorage(selectedVideo);

      // Envoyer la vidéo
      const result = await telegramPublisher.sendVideo({
        chatId: chatId,
        video: videoUrl,
        caption: postContent
      });

      if (result.success) {
        alert(`Vidéo envoyée! Message ID: ${result.messageId}`);
      } else {
        alert(`Erreur: ${result.error}`);
      }
    } else {
      // Envoyer juste le texte
      const result = await telegramPublisher.sendMessage({
        chatId: chatId,
        text: postContent,
        parseMode: 'HTML'
      });

      if (result.success) {
        alert(`Message envoyé! ID: ${result.messageId}`);
      } else {
        alert(`Erreur: ${result.error}`);
      }
    }
  } catch (error) {
    console.error('Erreur publication Telegram:', error);
    alert('Erreur lors de la publication');
  }
}
```

### 6.2 Configuration du Canal (sans OAuth)

Créez un formulaire pour sauvegarder le chatId:

```typescript
function TelegramChannelSetup() {
  const [chatId, setChatId] = useState('');

  async function handleSave() {
    // Valider le chatId
    if (!chatId.startsWith('@') && !chatId.startsWith('-')) {
      alert('L\'ID du canal doit commencer par @ ou -');
      return;
    }

    // Tester la connexion
    const publisher = new TelegramPublisher(telegramConfig.botToken);
    try {
      await publisher.getChatInfo(chatId);

      // Sauvegarder dans Supabase
      await saveTelegramConnection(chatId);

      alert('Canal Telegram configuré avec succès!');
    } catch (error) {
      alert('Impossible de se connecter au canal. Vérifiez que le bot est administrateur.');
    }
  }

  return (
    <div className="space-y-4">
      <h3>Configuration Telegram</h3>

      <div>
        <label>ID du canal ou groupe</label>
        <input
          type="text"
          value={chatId}
          onChange={(e) => setChatId(e.target.value)}
          placeholder="@votre_canal ou -1001234567890"
          className="w-full p-2 rounded-lg bg-secondary border border-border"
        />
        <p className="text-sm text-muted-foreground mt-1">
          Assurez-vous que votre bot (@basira_publishing_bot) est administrateur du canal
        </p>
      </div>

      <button onClick={handleSave} className="btn-primary">
        Sauvegarder
      </button>
    </div>
  );
}
```

---

## Étape 7: Tester l'Intégration

### 7.1 Test du Bot

1. Vérifiez que le bot fonctionne:
   ```
   https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getMe
   ```
   Devrait retourner les infos du bot

2. Testez l'envoi d'un message simple:
   ```
   https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage?chat_id=@votre_canal&text=Test
   ```

### 7.2 Test depuis l'Application

1. Lancez l'application: `npm run dev`
2. Allez sur "Comptes Connectés"
3. Configurez Telegram avec le chatId
4. Allez sur "Créer une Publication"
5. Sélectionnez Telegram
6. Écrivez: `"Test de publication depuis <b>BasiraPublishing</b>! 🚀"`
7. Cliquez sur "Publier"
8. Vérifiez dans votre canal Telegram

---

## Étape 8: Contraintes et Limites

### 8.1 Limites Techniques

| Contrainte | Limite |
|------------|--------|
| **Texte** | Max 4096 caractères |
| **Caption (photo/vidéo)** | Max 1024 caractères |
| **Taille photo** | Max 10 Mo |
| **Taille vidéo** | Max 50 Mo |
| **Taille document** | Max 2 Go |
| **Messages/seconde** | 30 messages |
| **Messages/minute (même chat)** | 20 messages |

### 8.2 Limites API

| Action | Limite |
|--------|--------|
| **Messages/seconde (global)** | 30 |
| **Messages/seconde (même chat)** | 1 |
| **Appels API/seconde** | 30 |

### 8.3 Formatage du Texte

Telegram supporte deux modes:

**HTML**:
```html
<b>gras</b>
<i>italique</i>
<u>souligné</u>
<s>barré</s>
<a href="url">lien</a>
<code>code</code>
<pre>bloc de code</pre>
```

**Markdown**:
```markdown
*gras*
_italique_
__souligné__
~barré~
[lien](url)
`code`
```

---

## Étape 9: Pas de Refresh Token

Telegram n'utilise **pas de tokens expirables**. Le bot token est permanent jusqu'à révocation manuelle.

**Avantages**:
- ✅ Pas de gestion de refresh
- ✅ Pas d'expiration
- ✅ Configuration simple

**Inconvénients**:
- ⚠️ Si le token fuit, il faut le révoquer manuellement via BotFather
- ⚠️ Pas de granularité par utilisateur (un seul bot pour tous)

---

## Étape 10: Troubleshooting

### Erreur: "Bad Request: chat not found"

**Cause**: Chat ID incorrect ou bot pas ajouté au canal

**Solution**:
- Vérifier le chat ID
- S'assurer que le bot est administrateur du canal
- Pour canaux publics, utiliser `@username`
- Pour canaux privés, utiliser l'ID numérique

### Erreur: "Forbidden: bot is not a member of the channel"

**Cause**: Le bot n'est pas ajouté au canal

**Solution**:
1. Ouvrir le canal Telegram
2. Ajouter le bot comme administrateur
3. Donner la permission "Publier des messages"

### Erreur: "Wrong file identifier/http url specified"

**Cause**: URL de fichier invalide ou inaccessible

**Solution**:
- Vérifier que l'URL est accessible publiquement
- Tester l'URL dans un navigateur
- S'assurer que l'URL est en HTTPS

### Messages envoyés mais pas visibles

**Cause**: Canal privé ou restrictions

**Solution**:
- Vérifier que vous êtes membre du canal
- Vérifier les paramètres de visibilité du canal
- Le bot doit avoir la permission "Publier des messages"

### Erreur: "Too Many Requests: retry after X"

**Cause**: Rate limit dépassé

**Solution**:
```typescript
// Implémenter un retry avec délai
async function sendWithRetry(content: MessageContent, retries = 3) {
  for (let i = 0; i < retries; i++) {
    try {
      return await telegramPublisher.sendMessage(content);
    } catch (error: any) {
      if (error.message.includes('retry after') && i < retries - 1) {
        const waitTime = parseInt(error.message.match(/\d+/)[0]) * 1000;
        await new Promise(resolve => setTimeout(resolve, waitTime));
        continue;
      }
      throw error;
    }
  }
}
```

---

## Résumé des Fichiers Modifiés

✅ **Configuration existante**:
- `src/types/social.ts` - Type `telegram` ajouté

✨ **Nouveaux fichiers créés**:
- `src/config/telegram.ts` - Configuration bot token
- `src/services/publishers/TelegramPublisher.ts` - Service de publication

---

## Checklist Complète

### Configuration
- [ ] Compte Telegram créé
- [ ] Bot créé via @BotFather
- [ ] Bot token récupéré et sauvegardé
- [ ] Canal ou groupe Telegram créé
- [ ] Bot ajouté comme administrateur du canal
- [ ] Permissions "Publier des messages" accordées
- [ ] Chat ID récupéré
- [ ] Variables d'environnement configurées

### Développement
- [ ] `telegram.ts` config créé
- [ ] `TelegramPublisher.ts` créé et implémenté
- [ ] Intégration dans `CreatePostPage.tsx`
- [ ] Formulaire de configuration du canal
- [ ] Support texte, photo, vidéo
- [ ] Formatage HTML/Markdown

### Tests
- [ ] Test du bot via API directe
- [ ] Test d'envoi de message texte
- [ ] Test d'envoi de photo
- [ ] Test d'envoi de vidéo
- [ ] Test de formatage (gras, italique, etc.)
- [ ] Vérification dans le canal Telegram

### Production
- [ ] Bot token sécurisé (pas exposé côté client)
- [ ] Gestion des rate limits
- [ ] Gestion des erreurs réseau
- [ ] Logging approprié

---

## Prochaine Étape

Passez à **Reddit** (Guide suivant: `docs/oauth-guides/REDDIT.md`)

**Temps estimé pour Telegram**: 2-3 heures
**Complexité**: ⭐ Très Facile (pas d'OAuth, API simple)

---

**📚 Ressources Officielles**:
- [Telegram Bot API](https://core.telegram.org/bots/api)
- [BotFather](https://t.me/botfather)
- [Bot FAQ](https://core.telegram.org/bots/faq)
- [Formatting Options](https://core.telegram.org/bots/api#formatting-options)
