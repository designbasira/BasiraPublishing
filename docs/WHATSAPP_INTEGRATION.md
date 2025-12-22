# Intégration WhatsApp Business - BasiraPublishing

## Vue d'ensemble

BasiraPublishing supporte l'envoi de messages WhatsApp via l'API WhatsApp Business Cloud. Cette intégration permet d'envoyer :

- Messages texte
- Images avec légende
- Vidéos avec légende
- Documents (PDF, fichiers)
- Messages template approuvés

## Prérequis

### 1. Compte WhatsApp Business

1. Créer un [compte Meta Business](https://business.facebook.com/)
2. Créer une [App Facebook](https://developers.facebook.com/apps/)
3. Ajouter le produit "WhatsApp" à votre App
4. Configurer un numéro de téléphone WhatsApp Business

### 2. Configuration requise

- **WABA ID** : WhatsApp Business Account ID
- **Phone Number ID** : ID du numéro de téléphone
- **Access Token** : Token permanent pour l'API
- **App ID** : ID de l'application Facebook
- **App Secret** : Secret de l'application

## Configuration

### Variables d'environnement

Ajouter dans `.env` ou `.env.local` :

```bash
# WhatsApp Business API Configuration
VITE_WHATSAPP_APP_ID=votre-app-id
VITE_WHATSAPP_APP_SECRET=votre-app-secret
VITE_WHATSAPP_PHONE_NUMBER_ID=votre-phone-number-id
VITE_WHATSAPP_BUSINESS_ACCOUNT_ID=votre-waba-id
VITE_WHATSAPP_ACCESS_TOKEN=votre-permanent-token
```

### Obtenir les credentials

#### 1. App ID et Secret

1. Aller sur [Facebook Developers](https://developers.facebook.com/apps/)
2. Sélectionner votre App
3. Settings > Basic
4. Copier "App ID" et "App Secret"

#### 2. Phone Number ID

1. Dans votre App Facebook, aller à WhatsApp > API Setup
2. Sous "From", copier le "Phone number ID" (format: `123456789012345`)

#### 3. Business Account ID (WABA ID)

1. WhatsApp > API Setup
2. Copier le "WhatsApp Business Account ID"

#### 4. Permanent Access Token

**Méthode 1 : Via System User (Recommandé pour production)**

1. Meta Business Suite > Settings > Business Settings
2. Users > System Users
3. Créer un System User
4. Assigner des permissions WhatsApp
5. Générer un token permanent

**Méthode 2 : Via Graph API Explorer (Pour test)**

1. [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
2. Sélectionner votre App
3. User or Page > Sélectionner votre WABA
4. Permissions : `whatsapp_business_messaging`, `whatsapp_business_management`
5. Générer Access Token
6. ⚠️ **Note** : Ce token expire après 60 jours

## Utilisation

### Exemple 1 : Envoyer un message texte

```typescript
import { createWhatsAppPublisher } from '@/services/publishers/WhatsAppPublisher';

// Créer une instance
const publisher = createWhatsAppPublisher(
  import.meta.env.VITE_WHATSAPP_ACCESS_TOKEN!,
  import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID!
);

// Envoyer un message texte simple
const result = await publisher.sendTextMessage(
  '+33612345678', // Numéro avec code pays
  'Bonjour ! Ceci est un message de test.'
);

if (result.success) {
  console.log('Message envoyé :', result.messageId);
} else {
  console.error('Erreur :', result.error);
}
```

### Exemple 2 : Envoyer une image

```typescript
const result = await publisher.sendImageMessage(
  '+33612345678',
  'https://example.com/image.jpg',
  'Voici une belle image !'
);
```

### Exemple 3 : Envoyer une vidéo

```typescript
const result = await publisher.sendVideoMessage(
  '+33612345678',
  'https://example.com/video.mp4',
  'Regardez cette vidéo !'
);
```

### Exemple 4 : Envoyer un document

```typescript
const result = await publisher.sendDocumentMessage(
  '+33612345678',
  'https://example.com/brochure.pdf',
  'brochure.pdf',
  'Notre brochure 2024'
);
```

### Exemple 5 : Envoyer un template

```typescript
// Les templates doivent être pré-approuvés par Meta
const result = await publisher.sendTemplateMessage(
  '+33612345678',
  'hello_world', // Nom du template
  'en', // Code langue
  [] // Paramètres du template (optionnel)
);
```

## Format des numéros de téléphone

Les numéros doivent être au format international avec le code pays :

✅ **Formats valides :**
- `+33612345678` (France)
- `+12025551234` (USA)
- `+442071234567` (UK)

❌ **Formats invalides :**
- `06 12 34 56 78` (manque le code pays)
- `0612345678` (manque le +33)
- `33612345678` (manque le +)

### Helper de formatage

```typescript
import { formatPhoneNumber } from '@/services/publishers/WhatsAppPublisher';

// Convertir un numéro français
const formatted = formatPhoneNumber('06 12 34 56 78', '33');
// Résultat: "+33612345678"

// Avec un numéro international déjà formaté
const alreadyFormatted = formatPhoneNumber('+33612345678');
// Résultat: "+33612345678"
```

## Templates WhatsApp

### Qu'est-ce qu'un template ?

Les templates sont des messages pré-approuvés par Meta pour initier des conversations avec les utilisateurs.

### Créer un template

1. Aller sur [Business Manager](https://business.facebook.com/)
2. WhatsApp Manager > Message Templates
3. Cliquer "Create Template"
4. Choisir une catégorie :
   - **Marketing** : Promotions, offres
   - **Utility** : Confirmations, alertes
   - **Authentication** : Codes OTP

5. Définir le contenu :
   - Header (optionnel) : Texte, image ou vidéo
   - Body : Message principal avec variables `{{1}}`, `{{2}}`
   - Footer (optionnel) : Texte petit
   - Buttons (optionnel) : Call-to-action, Quick reply

6. Soumettre pour approbation (généralement approuvé en 24h)

### Utiliser un template

```typescript
// Template simple sans variables
await publisher.sendTemplateMessage(
  '+33612345678',
  'hello_world',
  'fr'
);

// Template avec variables
await publisher.sendTemplateMessage(
  '+33612345678',
  'order_confirmation',
  'fr',
  [
    {
      type: 'body',
      parameters: [
        { type: 'text', text: 'Jean' }, // {{1}}
        { type: 'text', text: 'CMD-12345' }, // {{2}}
      ],
    },
  ]
);
```

## Limitations et Restrictions

### 1. Fenêtre de conversation (24h)

- **Avec template** : Peut initier la conversation à tout moment
- **Sans template** : Ne peut répondre que dans les 24h suivant le dernier message du client

### 2. Limites de rate (selon le tier)

| Tier | Messages/jour |
|------|---------------|
| Tier 1 | 1,000 |
| Tier 2 | 10,000 |
| Tier 3 | 100,000 |
| Tier 4 (Unlimited) | Illimité |

**Note** : Le tier augmente automatiquement selon la qualité des messages (taux de lecture, blocages, etc.)

### 3. Types de médias supportés

**Images :**
- Formats : JPEG, PNG
- Taille max : 5 MB
- Recommandé : 1024x1024 px

**Vidéos :**
- Formats : MP4, 3GPP
- Taille max : 16 MB
- Durée max : Recommandé < 60s

**Documents :**
- Formats : PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX
- Taille max : 100 MB

### 4. Restrictions de contenu

❌ **Interdit** :
- Spam ou messages non sollicités
- Contenu violent ou haineux
- Fausses informations
- Produits illégaux

✅ **Autorisé** :
- Notifications transactionnelles
- Confirmations de commande
- Rappels de rendez-vous
- Support client
- Marketing (avec opt-in)

## Gestion du profil Business

### Obtenir le profil

```typescript
const profile = await publisher.getBusinessProfile();

console.log(profile.about); // Description
console.log(profile.address); // Adresse
console.log(profile.email); // Email
console.log(profile.websites); // Sites web
```

### Mettre à jour le profil

```typescript
const updated = await publisher.updateBusinessProfile({
  about: 'Votre description ici',
  address: '123 Rue Example, Paris',
  email: 'contact@example.com',
  websites: ['https://example.com'],
});

if (updated) {
  console.log('Profil mis à jour !');
}
```

## Webhooks (Réception de messages)

Pour recevoir les messages entrants, configurer un webhook :

1. App Dashboard > WhatsApp > Configuration
2. Callback URL : `https://votredomaine.com/webhooks/whatsapp`
3. Verify Token : Choisir un token secret
4. S'abonner aux événements : `messages`

**Endpoint à créer** :

```typescript
// supabase/functions/whatsapp-webhook/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

serve(async (req) => {
  if (req.method === 'GET') {
    // Vérification du webhook
    const url = new URL(req.url);
    const mode = url.searchParams.get('hub.mode');
    const token = url.searchParams.get('hub.verify_token');
    const challenge = url.searchParams.get('hub.challenge');

    if (mode === 'subscribe' && token === 'YOUR_VERIFY_TOKEN') {
      return new Response(challenge, { status: 200 });
    }
    return new Response('Forbidden', { status: 403 });
  }

  if (req.method === 'POST') {
    // Traiter les messages entrants
    const body = await req.json();

    const messages = body.entry?.[0]?.changes?.[0]?.value?.messages || [];

    for (const message of messages) {
      console.log('Message reçu:', message);
      // Traiter le message (sauvegarder en DB, notifier, etc.)
    }

    return new Response('OK', { status: 200 });
  }

  return new Response('Method not allowed', { status: 405 });
});
```

## Coûts

### Pricing WhatsApp Business Cloud API

**Conversations :**
- **Marketing** : $0.0136 - $0.1029 par conversation (selon le pays)
- **Utility** : $0.0068 - $0.0342 par conversation
- **Authentication** : $0.0051 - $0.0257 par conversation
- **Service** : $0.0068 - $0.0342 par conversation

**1,000 conversations gratuites/mois** sur tous les comptes WhatsApp Business

Une conversation = fenêtre de 24h avec un utilisateur

## Bonnes pratiques

### 1. Opt-in utilisateur

Toujours obtenir le consentement avant d'envoyer des messages :

```
✅ "Acceptez-vous de recevoir nos notifications par WhatsApp ?"
❌ Envoyer sans demander
```

### 2. Qualité des messages

- Messages pertinents et utiles
- Fréquence raisonnable
- Permettre de se désabonner facilement
- Répondre rapidement aux messages entrants

### 3. Respect de la vie privée

- Ne pas partager les données utilisateurs
- Chiffrer les données sensibles
- Respecter le RGPD

### 4. Monitoring

Surveiller :
- Taux de livraison
- Taux de lecture
- Taux de blocage/signalement
- Quality rating (maintenir "Haute qualité")

## Dépannage

### Erreur : "Invalid phone number"

Le numéro doit inclure le code pays avec `+` :

```typescript
// ❌ Incorrect
"+33 6 12 34 56 78"  // Espaces
"0612345678"         // Pas de code pays

// ✅ Correct
"+33612345678"
```

### Erreur : "Recipient phone number not found"

Le numéro n'a pas WhatsApp ou n'est pas valide.

### Erreur : "Message undeliverable"

- Numéro bloqué/invalide
- Utilisateur a bloqué votre numéro Business
- Problème réseau du destinataire

### Erreur : "Template not found"

Le template n'existe pas ou n'est pas approuvé.

### Erreur : "Rate limit exceeded"

Vous avez dépassé la limite de votre tier. Attendre ou augmenter le tier.

## Testing

### 1. Numéro de test

Ajouter des numéros de test dans App Dashboard > WhatsApp > API Setup > "Send and receive messages"

### 2. Mode Sandbox

Utiliser le numéro de test fourni par Meta pour tester sans consommer de quota.

### 3. Vérification

```typescript
// Vérifier la configuration
const isValid = await publisher.checkPhoneNumber('+33612345678');
console.log('Numéro valide:', isValid);

// Obtenir les templates disponibles
const templates = await publisher.getTemplates();
console.log('Templates disponibles:', templates.length);
```

## Support

- **Documentation officielle** : https://developers.facebook.com/docs/whatsapp/cloud-api
- **Graph API Explorer** : https://developers.facebook.com/tools/explorer/
- **Business Support** : https://business.facebook.com/business/help
- **Community Forum** : https://developers.facebook.com/community/

## Mises à jour

Vérifier régulièrement :
- Nouvelles versions de l'API
- Changements de tarification
- Nouvelles fonctionnalités
- Politique de contenu

Dernière mise à jour : Décembre 2024
