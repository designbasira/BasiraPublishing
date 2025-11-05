# Guide d'Intégration WhatsApp Business

## Vue d'ensemble

WhatsApp Business propose une API pour les entreprises permettant d'envoyer des messages, images et documents à des contacts. L'API est destinée aux communications business (customer service, notifications), pas au spam.

**Niveau de Difficulté**: ⭐⭐⭐⭐⭐ Très Difficile
**Temps d'Intégration Estimé**: 20-30 heures
**Prérequis**: Business vérifiée + Approbation Meta

---

## Étape 1: Prérequis

### 1.1 Compte Requis

Vous devez avoir:
- ✅ Un compte Facebook Business vérifié
- ✅ Une entreprise légitime et vérifiée
- ✅ Un numéro de téléphone dédié (non utilisé sur WhatsApp personnel)
- ✅ Budget pour l'API (payante après un certain seuil)

### 1.2 Différence entre WhatsApp Types

| Type | Usage | API | Coût |
|------|-------|-----|------|
| **WhatsApp Personnel** | Usage privé | ❌ Aucune | Gratuit |
| **WhatsApp Business App** | PME | ❌ Limitée | Gratuit |
| **WhatsApp Business API** | Entreprises | ✅ Complète | Payant |

**⚠️ Important**: Ce guide concerne **WhatsApp Business API** (la plus complexe).

---

## Étape 2: Créer un Compte WhatsApp Business

### 2.1 Accéder à Meta Business Suite

1. Allez sur [business.facebook.com](https://business.facebook.com)
2. Connectez-vous avec votre compte Facebook
3. Sélectionnez ou créez un **Business Manager**

### 2.2 Ajouter WhatsApp Business

1. Dans Business Manager, allez dans **"Paramètres"**
2. Dans le menu latéral, cliquez sur **"Comptes" > "Comptes WhatsApp"**
3. Cliquez sur **"Ajouter"**
4. Choisissez **"Créer un compte WhatsApp Business"**

### 2.3 Configuration du Compte

**Informations requises**:
- **Nom commercial**: `BasiraPublishing`
- **Catégorie**: Sélectionnez la catégorie appropriée
- **Numéro de téléphone**: Un numéro dédié (non utilisé ailleurs)
- **Pays**: Sélectionnez votre pays

**⚠️ Très Important**:
- Le numéro NE PEUT PAS être utilisé sur WhatsApp personnel
- Le numéro sera vérifié par SMS/appel
- Une fois associé, difficile à changer

### 2.4 Vérification du Numéro

1. WhatsApp envoie un code par SMS
2. Entrez le code de vérification
3. Le numéro est maintenant associé à votre Business

---

## Étape 3: Créer une Application Meta

### 3.1 Créer l'Application

1. Allez sur [developers.facebook.com/apps](https://developers.facebook.com/apps)
2. Cliquez sur **"Create App"**
3. Sélectionnez le type: **"Business"**
4. Remplissez:
   - **App name**: `BasiraPublishing`
   - **Contact email**: Votre email
   - **Business Manager**: Sélectionnez votre business
5. Cliquez sur **"Create App"**

### 3.2 Ajouter WhatsApp Product

1. Dans le dashboard de l'app, recherchez **"WhatsApp"**
2. Cliquez sur **"Set Up"**
3. Sélectionnez votre compte WhatsApp Business créé à l'étape 2
4. Associez le numéro de téléphone

### 3.3 Configuration de l'API

Dans **"WhatsApp" > "Getting Started"**:

1. **Phone Number**: Vérifier que votre numéro est bien associé
2. **WhatsApp Business Account**: Vérifié ✅
3. **Permanent Token**: Créer un token permanent (voir étape 4)

---

## Étape 4: Obtenir un Token Permanent

### 4.1 Token Temporaire (Test)

Par défaut, Meta fournit un token temporaire (24h) pour tester.

**Récupérer le token temporaire**:
1. Dans **"WhatsApp" > "API Setup"**
2. Section **"Temporary access token"**
3. Copiez le token

### 4.2 Créer un Token Permanent (System User)

Pour la production, créez un **System User**:

1. Allez dans **Meta Business Suite > Paramètres > Utilisateurs > Utilisateurs système**
2. Cliquez sur **"Ajouter"**
3. Nom: `BasiraPublishing API`
4. Rôle: **"Admin"**
5. Cliquez sur **"Créer un utilisateur système"**

**Générer le token**:
1. Cliquez sur l'utilisateur système créé
2. Cliquez sur **"Générer un nouveau token"**
3. Sélectionnez votre app
4. Permissions requises:
   - `whatsapp_business_messaging`
   - `whatsapp_business_management`
5. Cliquez sur **"Générer le token"**

**💾 Copiez et sauvegardez ce token! Il ne sera plus affiché.**

---

## Étape 5: Configuration dans le Projet

### 5.1 Variables d'Environnement

Dans votre fichier `.env`:

```env
# WhatsApp Business API
VITE_WHATSAPP_PHONE_NUMBER_ID=123456789012345
VITE_WHATSAPP_ACCESS_TOKEN=votre_token_permanent
VITE_WHATSAPP_BUSINESS_ACCOUNT_ID=987654321098765

# URL de base
VITE_APP_URL=http://localhost:5173
```

**Où trouver ces IDs**:
- **Phone Number ID**: Dans WhatsApp > API Setup
- **Business Account ID**: Dans WhatsApp > Settings

### 5.2 Configuration (Pas d'OAuth)

⚠️ **Important**: WhatsApp Business API n'utilise **PAS OAuth** pour l'authentification. Elle utilise un **System User Token**.

```typescript
// src/config/whatsapp.ts
export interface WhatsAppConfig {
  phoneNumberId: string;
  accessToken: string;
  businessAccountId: string;
}

export const whatsappConfig: WhatsAppConfig = {
  phoneNumberId: import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID || '',
  accessToken: import.meta.env.VITE_WHATSAPP_ACCESS_TOKEN || '',
  businessAccountId: import.meta.env.VITE_WHATSAPP_BUSINESS_ACCOUNT_ID || ''
};
```

---

## Étape 6: Implémenter le Publisher WhatsApp

### 6.1 Créer le Fichier Publisher

Créez le fichier `src/services/publishers/WhatsAppPublisher.ts`:

```typescript
/**
 * Service de publication WhatsApp Business
 * Permet d'envoyer des messages aux contacts WhatsApp
 *
 * ⚠️ WhatsApp Business API:
 * - Payant après un certain seuil de messages
 * - Nécessite opt-in des destinataires
 * - Règles anti-spam strictes
 * - Templates requis pour certains types de messages
 */

import { logger } from '../../utils/logger';

export interface TextMessage {
  to: string;              // Numéro de téléphone au format international
  text: string;            // Texte du message
  previewUrl?: boolean;    // Afficher aperçu des URLs
}

export interface MediaMessage {
  to: string;
  type: 'image' | 'video' | 'document';
  mediaUrl: string;        // URL du média
  caption?: string;        // Légende
  filename?: string;       // Nom du fichier (pour documents)
}

export interface TemplateMessage {
  to: string;
  templateName: string;    // Nom du template approuvé
  language: string;        // Code langue (ex: 'en', 'fr')
  parameters?: string[];   // Paramètres du template
}

export interface SendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Service WhatsApp Business
 */
export class WhatsAppPublisher {
  private readonly baseUrl = 'https://graph.facebook.com/v18.0';

  constructor(
    private phoneNumberId: string,
    private accessToken: string
  ) {}

  /**
   * Envoie un message texte
   */
  async sendTextMessage(message: TextMessage): Promise<SendResult> {
    try {
      logger.info('Sending WhatsApp text message', {
        to: message.to,
        textLength: message.text.length
      });

      // Validation
      const validation = this.validatePhoneNumber(message.to);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      const response = await fetch(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: message.to,
            type: 'text',
            text: {
              preview_url: message.previewUrl || false,
              body: message.text
            }
          })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de l\'envoi du message');
      }

      const data = await response.json();
      const messageId = data.messages[0].id;

      logger.info('Message sent successfully', { messageId });

      return {
        success: true,
        messageId
      };
    } catch (error) {
      logger.error('Error sending WhatsApp message', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Envoie une image
   */
  async sendImage(message: MediaMessage): Promise<SendResult> {
    try {
      logger.info('Sending WhatsApp image', { to: message.to });

      const response = await fetch(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: message.to,
            type: 'image',
            image: {
              link: message.mediaUrl,
              caption: message.caption || ''
            }
          })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de l\'envoi de l\'image');
      }

      const data = await response.json();

      return {
        success: true,
        messageId: data.messages[0].id
      };
    } catch (error) {
      logger.error('Error sending image', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Envoie un document
   */
  async sendDocument(message: MediaMessage): Promise<SendResult> {
    try {
      logger.info('Sending WhatsApp document', { to: message.to });

      const response = await fetch(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: message.to,
            type: 'document',
            document: {
              link: message.mediaUrl,
              caption: message.caption || '',
              filename: message.filename || 'document.pdf'
            }
          })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de l\'envoi du document');
      }

      const data = await response.json();

      return {
        success: true,
        messageId: data.messages[0].id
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
   * Envoie un message template
   * Les templates doivent être pré-approuvés par Meta
   */
  async sendTemplateMessage(message: TemplateMessage): Promise<SendResult> {
    try {
      logger.info('Sending WhatsApp template message', {
        to: message.to,
        template: message.templateName
      });

      const components = message.parameters
        ? [
            {
              type: 'body',
              parameters: message.parameters.map(param => ({
                type: 'text',
                text: param
              }))
            }
          ]
        : [];

      const response = await fetch(
        `${this.baseUrl}/${this.phoneNumberId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            messaging_product: 'whatsapp',
            to: message.to,
            type: 'template',
            template: {
              name: message.templateName,
              language: {
                code: message.language
              },
              components
            }
          })
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Échec de l\'envoi du template');
      }

      const data = await response.json();

      return {
        success: true,
        messageId: data.messages[0].id
      };
    } catch (error) {
      logger.error('Error sending template', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  /**
   * Valide un numéro de téléphone
   */
  validatePhoneNumber(phone: string): { isValid: boolean; error?: string } {
    // Retirer les espaces et caractères spéciaux
    const cleaned = phone.replace(/\D/g, '');

    // Doit commencer par un code pays (au moins 10 chiffres)
    if (cleaned.length < 10) {
      return {
        isValid: false,
        error: 'Numéro de téléphone trop court'
      };
    }

    // WhatsApp nécessite le format international (avec code pays)
    if (!phone.startsWith('+')) {
      return {
        isValid: false,
        error: 'Le numéro doit être au format international (+33...)'
      };
    }

    return { isValid: true };
  }

  /**
   * Formate un numéro de téléphone au format WhatsApp
   */
  formatPhoneNumber(phone: string): string {
    // Retirer tous les caractères non numériques
    let cleaned = phone.replace(/\D/g, '');

    // Ajouter + au début si absent
    if (!phone.startsWith('+')) {
      cleaned = '+' + cleaned;
    }

    return cleaned;
  }
}
```

---

## Étape 7: Comprendre les Limitations

### 7.1 Règles Anti-Spam

WhatsApp a des règles **TRÈS STRICTES**:

❌ **Interdit**:
- Envoyer des messages à des personnes qui n'ont pas consenti (opt-in)
- Spam ou messages marketing non sollicités
- Messages automatisés sans contexte business légitime
- Acheter des listes de numéros

✅ **Autorisé**:
- Messages à des clients existants (avec opt-in)
- Notifications transactionnelles (commandes, rendez-vous)
- Service client
- Messages templates approuvés

### 7.2 Opt-In Requis

**Obligation légale**: Vous devez avoir le consentement explicite de chaque destinataire.

**Moyens d'opt-in valides**:
- Formulaire sur votre site avec case à cocher
- Envoi d'un message initiateur par le contact
- Conversation existante (< 24h)

**Exemple d'opt-in**:
```
☐ J'accepte de recevoir des notifications sur WhatsApp au +33612345678
```

### 7.3 Fenêtre de 24 Heures

**Règle importante**:
- Après le dernier message du contact → vous avez **24h** pour répondre librement
- Après 24h → vous devez utiliser un **message template** approuvé

### 7.4 Coûts

| Type de Message | Coût (estimation) |
|-----------------|-------------------|
| **Messages initiés par l'utilisateur** | Gratuits (premiers 1000/mois) |
| **Messages business** | ~$0.005 - $0.05 par message |
| **Templates marketing** | Plus cher |

**⚠️ Important**: Les prix varient selon le pays et le volume.

---

## Étape 8: Créer des Message Templates

### 8.1 Pourquoi des Templates?

WhatsApp nécessite que certains types de messages soient **pré-approuvés** par Meta pour éviter le spam.

### 8.2 Créer un Template

1. Dans **Meta Business Suite > WhatsApp Manager**
2. Allez dans **"Message templates"**
3. Cliquez sur **"Create template"**
4. Remplissez:

   **Category**: `TRANSACTIONAL` (plus facile à approuver)

   **Name**: `order_confirmation`

   **Language**: `French`

   **Header** (optionnel): `Votre commande`

   **Body**:
   ```
   Bonjour {{1}},

   Votre commande #{{2}} a été confirmée.
   Montant: {{3}}€

   Merci pour votre confiance!
   ```

   **Footer** (optionnel): `BasiraPublishing`

   **Buttons** (optionnel): Ajouter des boutons d'action

5. Soumettez pour validation

**⏱️ Temps d'approbation**: 30 minutes à 24 heures

---

## Étape 9: Intégration dans l'Application

### 9.1 Utiliser le Publisher

```typescript
import { WhatsAppPublisher } from '../services/publishers/WhatsAppPublisher';
import { whatsappConfig } from '../config/whatsapp';

const whatsappPublisher = new WhatsAppPublisher(
  whatsappConfig.phoneNumberId,
  whatsappConfig.accessToken
);

async function handleWhatsAppSend() {
  try {
    // 1. Vérifier l'opt-in du contact
    const hasOptIn = await checkContactOptIn(recipientPhone);

    if (!hasOptIn) {
      alert('Ce contact n\'a pas consenti à recevoir des messages WhatsApp');
      return;
    }

    // 2. Formater le numéro
    const formattedPhone = whatsappPublisher.formatPhoneNumber(recipientPhone);

    // 3. Envoyer le message
    const result = await whatsappPublisher.sendTextMessage({
      to: formattedPhone,
      text: messageContent,
      previewUrl: true
    });

    if (result.success) {
      alert(`Message envoyé! ID: ${result.messageId}`);
    } else {
      alert(`Erreur: ${result.error}`);
    }
  } catch (error) {
    console.error('Erreur envoi WhatsApp:', error);
  }
}
```

### 9.2 Gestion de l'Opt-In

```typescript
// Stocker les opt-ins dans Supabase
interface ContactOptIn {
  phone: string;
  opted_in: boolean;
  opted_in_at: Date;
  opt_in_method: 'form' | 'message' | 'conversation';
}

async function saveOptIn(phone: string, method: string): Promise<void> {
  await supabase.from('whatsapp_opt_ins').insert({
    phone,
    opted_in: true,
    opted_in_at: new Date(),
    opt_in_method: method
  });
}

async function checkContactOptIn(phone: string): Promise<boolean> {
  const { data } = await supabase
    .from('whatsapp_opt_ins')
    .select('opted_in')
    .eq('phone', phone)
    .single();

  return data?.opted_in || false;
}
```

---

## Étape 10: Troubleshooting

### Erreur: "Phone number not registered"

**Cause**: Votre numéro WhatsApp Business n'est pas encore vérifié

**Solution**:
- Vérifier le numéro dans Meta Business Suite
- Attendre la validation complète
- Vérifier le Phone Number ID

### Erreur: "Template not found"

**Cause**: Template n'existe pas ou n'est pas approuvé

**Solution**:
- Créer le template dans WhatsApp Manager
- Attendre l'approbation Meta (24h max)
- Utiliser le nom exact du template

### Erreur: "Message failed to send - Recipient not opted in"

**Cause**: Le contact n'a pas consenti

**Solution**:
- Obtenir l'opt-in explicite
- Documenter le consentement
- Respecter les règles RGPD/CCPA

### Messages non livrés

**Causes possibles**:
- Numéro invalide ou inexistant
- Contact a bloqué votre numéro business
- Problèmes de connectivité WhatsApp

**Solution**:
- Vérifier le format du numéro (+33...)
- Consulter les webhooks pour les statuts de livraison
- Implémenter la gestion des statuts

---

## Résumé et Recommandations

### Complexité de WhatsApp Business API

**Ce qui est Difficile**:
- 🔴 Configuration complexe (Business Manager, System User)
- 🔴 Coûts (payant après seuil)
- 🔴 Règles anti-spam très strictes
- 🔴 Opt-in obligatoire pour chaque contact
- 🔴 Templates nécessitant approbation
- 🔴 Fenêtre de 24h

**Ce qui est Facile**:
- 🟢 API bien documentée
- 🟢 Fiabilité élevée
- 🟢 Livraison quasi-instantanée

### Recommandation pour BasiraPublishing

**Question**: WhatsApp Business API est-elle adaptée à BasiraPublishing?

**Réponse**: **Probablement NON** ❌

**Raisons**:
1. **Usage inadapté**: WhatsApp est pour le B2C (entreprise → client), pas pour la publication de contenu comme les autres réseaux sociaux
2. **Opt-in complexe**: Chaque destinataire doit consentir individuellement
3. **Coûts élevés**: Payant rapidement
4. **Risque de bannissement**: Si utilisé pour du "broadcast" marketing

**Alternative suggérée**:
- **Retirer WhatsApp Business** de la liste des 12 plateformes
- **Remplacer par**: Discord, Mastodon, ou Tumblr (plus adaptés à la publication de contenu)

---

## Checklist (Si vous voulez quand même intégrer)

### Configuration
- [ ] Facebook Business Manager créé
- [ ] Entreprise vérifiée
- [ ] Compte WhatsApp Business créé
- [ ] Numéro dédié vérifié
- [ ] Application Meta créée
- [ ] WhatsApp Product ajouté
- [ ] System User Token créé
- [ ] Variables d'environnement configurées

### Développement
- [ ] `whatsapp.ts` config créé
- [ ] `WhatsAppPublisher.ts` créé et implémenté
- [ ] Système d'opt-in implémenté (BDD)
- [ ] Validation de numéros
- [ ] Gestion des coûts/limites

### Légal & Conformité
- [ ] Politique de confidentialité incluant WhatsApp
- [ ] Formulaire d'opt-in conforme RGPD
- [ ] Système de gestion des consentements
- [ ] Procédure d'opt-out claire

### Production
- [ ] Templates créés et approuvés
- [ ] Budget alloué pour les messages
- [ ] Monitoring des coûts
- [ ] Webhooks configurés pour statuts

---

## Conclusion Finale

**Temps estimé pour WhatsApp**: 20-30 heures
**Complexité**: ⭐⭐⭐⭐⭐ Très Difficile
**Recommandation**: ❌ **Ne PAS intégrer** pour BasiraPublishing

**Raison principale**: WhatsApp Business API n'est **PAS conçu** pour la publication de contenu comme Instagram/Twitter/TikTok. C'est un outil de **messaging B2C** (notifications, service client).

---

## Plateformes Alternatives Recommandées

Au lieu de WhatsApp, considérez:
1. **Discord** - Parfait pour les communautés
2. **Mastodon** - Réseau social open source
3. **Tumblr** - Microblogging visuel
4. **Medium** - Publication d'articles

---

**📚 Ressources Officielles**:
- [WhatsApp Business API Documentation](https://developers.facebook.com/docs/whatsapp)
- [Cloud API Reference](https://developers.facebook.com/docs/whatsapp/cloud-api)
- [Message Templates](https://developers.facebook.com/docs/whatsapp/message-templates)
- [Pricing](https://developers.facebook.com/docs/whatsapp/pricing)

---

## 🎉 Félicitations!

Vous avez terminé **tous les 12 guides d'intégration**!

**Récapitulatif**:
1. ✅ Instagram
2. ✅ Facebook
3. ✅ TikTok
4. ✅ YouTube
5. ✅ Twitter/X
6. ✅ LinkedIn
7. ✅ Pinterest
8. ✅ Threads
9. ✅ Telegram
10. ✅ Reddit
11. ⚠️ Snapchat (limité)
12. ❌ WhatsApp Business (non recommandé)

**Recommandation finale**: Concentrez-vous sur les **8-10 premières plateformes** qui sont bien adaptées à la publication de contenu!
