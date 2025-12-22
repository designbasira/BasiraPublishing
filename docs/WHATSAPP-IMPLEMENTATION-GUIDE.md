# Guide d'Implémentation WhatsApp - BasiraPublishing

## 🎯 Objectif

Compléter l'intégration de WhatsApp Business API dans BasiraPublishing pour permettre l'envoi automatique de messages, images, vidéos et documents.

**Date :** 23 décembre 2025
**Status :** ⚠️ EN COURS D'IMPLÉMENTATION

---

## 📊 État Actuel

### ✅ Déjà Implémenté
- ✅ Classe `WhatsAppPublisher` complète ([src/services/publishers/WhatsAppPublisher.ts](../src/services/publishers/WhatsAppPublisher.ts))
  - Envoi de messages texte
  - Envoi d'images avec légende
  - Envoi de vidéos avec légende
  - Envoi de documents (PDF, etc.)
  - Envoi de templates pré-approuvés
  - Gestion du profil Business
  - Validation des numéros de téléphone

- ✅ Documentation complète ([docs/WHATSAPP_INTEGRATION.md](WHATSAPP_INTEGRATION.md))
  - Guide de configuration
  - Exemples d'utilisation
  - Limites et restrictions
  - Bonnes pratiques

### ❌ Manquant
- ❌ Intégration dans `publish-post` Edge Function
- ❌ Interface utilisateur pour saisir le numéro destinataire
- ❌ Support dans `CreatePostPage.tsx`
- ❌ Gestion des templates dans l'UI
- ❌ Configuration des variables d'environnement

---

## 🚧 Différences WhatsApp vs Autres Plateformes

WhatsApp est **fondamentalement différent** des autres plateformes sociales :

| Aspect | Autres Plateformes | WhatsApp |
|--------|-------------------|----------|
| **Type** | Réseau social public | Messagerie privée 1-to-1 |
| **Publication** | Post visible par tous les abonnés | Message envoyé à UNE personne |
| **Destinataire** | Followers automatiques | **Numéro de téléphone obligatoire** |
| **Contenu** | Posts publics | Messages privés |
| **Use case** | Marketing de masse | Communication directe |

### ⚠️ Problème Principal

**Les autres plateformes** :
```typescript
publishToInstagram(connection, content) {
  // Publie sur le compte Instagram connecté
  // Visible par tous les followers automatiquement
}
```

**WhatsApp** :
```typescript
publishToWhatsApp(connection, content, phoneNumber) {
  // Envoie un message à UN numéro spécifique
  // Nécessite le numéro du destinataire
}
```

---

## 💡 Solutions Proposées

### Option A : Liste de Diffusion (Recommandé)

Permettre à l'utilisateur de créer des listes de destinataires WhatsApp.

**Avantages :**
- ✅ Envoi à plusieurs contacts en une fois
- ✅ Gestion centralisée des destinataires
- ✅ Conforme au use case de BasiraPublishing

**Implémentation :**

1. **Nouvelle table `whatsapp_contacts`**
```sql
CREATE TABLE whatsapp_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  phone_number TEXT NOT NULL, -- Format: +33612345678
  name TEXT,
  tags TEXT[],
  opt_in BOOLEAN DEFAULT false, -- Consentement
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

2. **Nouvelle table `whatsapp_broadcast_lists`**
```sql
CREATE TABLE whatsapp_broadcast_lists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  contact_ids UUID[] NOT NULL, -- Array de whatsapp_contacts.id
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

3. **Interface `CreatePostPage.tsx`**
```tsx
// Nouvelle section pour WhatsApp
{selectedPlatforms.includes('whatsapp') && (
  <div className="whatsapp-recipients">
    <h3>Destinataires WhatsApp</h3>

    {/* Option 1: Liste de diffusion */}
    <select onChange={(e) => setWhatsAppBroadcastList(e.target.value)}>
      <option value="">Sélectionner une liste de diffusion</option>
      {broadcastLists.map(list => (
        <option key={list.id} value={list.id}>
          {list.name} ({list.contact_ids.length} contacts)
        </option>
      ))}
    </select>

    {/* Option 2: Saisie manuelle */}
    <input
      type="tel"
      placeholder="+33612345678"
      value={whatsAppPhoneNumber}
      onChange={(e) => setWhatsAppPhoneNumber(e.target.value)}
    />

    {/* Affichage du nombre de messages à envoyer */}
    <p className="text-sm text-gray-500">
      {recipientCount} message(s) seront envoyés
    </p>
  </div>
)}
```

4. **Modification Edge Function**
```typescript
async function publishToWhatsApp(
  connection: SocialConnection,
  content: PublishRequest['content'],
  recipients: string[] // Liste de numéros
): Promise<{ postId: string; postUrl?: string }> {
  const whatsappAccessToken = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
  const whatsappPhoneId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');

  if (!whatsappAccessToken || !whatsappPhoneId) {
    throw new Error('WhatsApp credentials not configured in environment');
  }

  const results = [];

  // Envoi à tous les destinataires
  for (const phoneNumber of recipients) {
    try {
      const url = `https://graph.facebook.com/v18.0/${whatsappPhoneId}/messages`;

      let messageData: any = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: phoneNumber,
      };

      // Déterminer le type de message
      if (content.media_urls && content.media_urls.length > 0) {
        if (content.media_type === 'image') {
          messageData.type = 'image';
          messageData.image = {
            link: content.media_urls[0],
            caption: content.text,
          };
        } else if (content.media_type === 'video') {
          messageData.type = 'video';
          messageData.video = {
            link: content.media_urls[0],
            caption: content.text,
          };
        }
      } else {
        // Message texte simple
        messageData.type = 'text';
        messageData.text = {
          body: content.text,
          preview_url: true,
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${whatsappAccessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'WhatsApp API error');
      }

      const data = await response.json();
      results.push({
        phoneNumber,
        messageId: data.messages[0].id,
        success: true,
      });
    } catch (error) {
      console.error(`Failed to send to ${phoneNumber}:`, error);
      results.push({
        phoneNumber,
        error: error.message,
        success: false,
      });
    }
  }

  // Retourner un résumé
  const successCount = results.filter(r => r.success).length;
  const failCount = results.filter(r => !r.success).length;

  return {
    postId: `whatsapp_broadcast_${Date.now()}`,
    postUrl: undefined,
    metadata: {
      totalSent: successCount,
      totalFailed: failCount,
      recipients: results,
    },
  };
}

// Dans le switch
case 'whatsapp':
  // Récupérer les destinataires depuis le body
  const recipients = body.whatsapp_recipients || [];
  if (recipients.length === 0) {
    throw new Error('Aucun destinataire WhatsApp spécifié');
  }
  return publishToWhatsApp(connection, content, recipients);
```

---

### Option B : Mode Template Only (Alternatif)

Utiliser WhatsApp uniquement pour les messages template pré-approuvés.

**Avantages :**
- ✅ Plus simple à implémenter
- ✅ Conforme aux règles WhatsApp Business
- ✅ Meilleure délivrabilité

**Inconvénients :**
- ❌ Nécessite l'approbation des templates par Meta
- ❌ Moins flexible
- ❌ Délai d'approbation (24-48h)

**Implémentation :**
1. Interface de gestion des templates
2. Sélection template + variables
3. Envoi via API templates

---

## 📋 Plan d'Implémentation (Option A - Recommandé)

### Phase 1 : Base de Données (30 min)

**Créer :** `supabase/migrations/032_whatsapp_contacts.sql`

```sql
-- ========================================
-- Migration: WhatsApp Contacts & Broadcast Lists
-- ========================================

-- Table des contacts WhatsApp
CREATE TABLE IF NOT EXISTS whatsapp_contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  phone_number TEXT NOT NULL,
  name TEXT,
  tags TEXT[] DEFAULT '{}',
  opt_in BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),

  UNIQUE(user_id, phone_number)
);

-- Table des listes de diffusion
CREATE TABLE IF NOT EXISTS whatsapp_broadcast_lists (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  contact_ids UUID[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index
CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_user ON whatsapp_contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_contacts_project ON whatsapp_contacts(project_id);
CREATE INDEX IF NOT EXISTS idx_whatsapp_broadcast_lists_user ON whatsapp_broadcast_lists(user_id);

-- RLS
ALTER TABLE whatsapp_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_broadcast_lists ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own contacts"
  ON whatsapp_contacts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own contacts"
  ON whatsapp_contacts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own contacts"
  ON whatsapp_contacts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own contacts"
  ON whatsapp_contacts FOR DELETE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own broadcast lists"
  ON whatsapp_broadcast_lists FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own broadcast lists"
  ON whatsapp_broadcast_lists FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own broadcast lists"
  ON whatsapp_broadcast_lists FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own broadcast lists"
  ON whatsapp_broadcast_lists FOR DELETE
  USING (auth.uid() = user_id);

-- Vérification
SELECT 'WhatsApp tables created successfully' AS status;
```

---

### Phase 2 : API Service (45 min)

**Créer :** `src/api/whatsappApi.ts`

```typescript
import { supabase } from '../lib/supabase';

export interface WhatsAppContact {
  id: string;
  user_id: string;
  project_id?: string;
  phone_number: string;
  name?: string;
  tags: string[];
  opt_in: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppBroadcastList {
  id: string;
  user_id: string;
  project_id?: string;
  name: string;
  description?: string;
  contact_ids: string[];
  created_at: string;
  updated_at: string;
}

// CRUD Contacts
export async function createContact(contact: Omit<WhatsAppContact, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('whatsapp_contacts')
    .insert(contact)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getContacts(projectId?: string) {
  let query = supabase.from('whatsapp_contacts').select('*');

  if (projectId) {
    query = query.eq('project_id', projectId);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function updateContact(id: string, updates: Partial<WhatsAppContact>) {
  const { data, error } = await supabase
    .from('whatsapp_contacts')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteContact(id: string) {
  const { error } = await supabase
    .from('whatsapp_contacts')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// CRUD Broadcast Lists
export async function createBroadcastList(list: Omit<WhatsAppBroadcastList, 'id' | 'created_at' | 'updated_at'>) {
  const { data, error } = await supabase
    .from('whatsapp_broadcast_lists')
    .insert(list)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getBroadcastLists(projectId?: string) {
  let query = supabase.from('whatsapp_broadcast_lists').select('*');

  if (projectId) {
    query = query.eq('project_id', projectId);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function updateBroadcastList(id: string, updates: Partial<WhatsAppBroadcastList>) {
  const { data, error } = await supabase
    .from('whatsapp_broadcast_lists')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteBroadcastList(id: string) {
  const { error } = await supabase
    .from('whatsapp_broadcast_lists')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// Helper: Get contacts from broadcast list
export async function getContactsFromList(listId: string): Promise<WhatsAppContact[]> {
  const { data: list, error: listError } = await supabase
    .from('whatsapp_broadcast_lists')
    .select('contact_ids')
    .eq('id', listId)
    .single();

  if (listError) throw listError;

  const { data: contacts, error: contactsError } = await supabase
    .from('whatsapp_contacts')
    .select('*')
    .in('id', list.contact_ids);

  if (contactsError) throw contactsError;

  return contacts;
}
```

---

### Phase 3 : Edge Function Modification (30 min)

**Modifier :** `supabase/functions/publish-post/index.ts`

Voir le code complet dans la section "Option A" ci-dessus.

---

### Phase 4 : Interface Utilisateur (1-2h)

**Créer :** `src/components/whatsapp/WhatsAppContactManager.tsx`

```typescript
// Gestionnaire de contacts WhatsApp
// Permet d'ajouter, modifier, supprimer des contacts
// Créer des listes de diffusion
```

**Modifier :** `src/components/CreatePostPage.tsx`

Ajouter une section spéciale pour WhatsApp quand la plateforme est sélectionnée.

---

### Phase 5 : Configuration (15 min)

**Ajouter dans `.env` :**
```bash
# WhatsApp Business API
VITE_WHATSAPP_APP_ID=your-app-id
VITE_WHATSAPP_APP_SECRET=your-app-secret
VITE_WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id
VITE_WHATSAPP_BUSINESS_ACCOUNT_ID=your-waba-id
VITE_WHATSAPP_ACCESS_TOKEN=your-permanent-token
```

**Ajouter dans Vercel :**
Variables d'environnement dans le dashboard Vercel.

---

## ⚠️ Limitations à Communiquer

1. **Fenêtre de 24h** : Sans template, ne peut répondre qu'aux utilisateurs qui ont envoyé un message dans les 24h
2. **Rate limits** : Dépend du tier WhatsApp Business (1,000 à illimité messages/jour)
3. **Opt-in obligatoire** : Les contacts doivent avoir consenti à recevoir des messages
4. **Coûts** : 1,000 conversations gratuites/mois, puis $0.01-0.10 par conversation selon le pays
5. **Pas de broadcast public** : WhatsApp est 1-to-1, pas un réseau social public

---

## ✅ Checklist d'Implémentation

### Base de Données
- [ ] Créer migration `032_whatsapp_contacts.sql`
- [ ] Exécuter `npm run db:migrate`
- [ ] Vérifier les tables dans Supabase Dashboard

### Backend
- [ ] Créer `src/api/whatsappApi.ts`
- [ ] Modifier `supabase/functions/publish-post/index.ts`
- [ ] Ajouter fonction `publishToWhatsApp()`
- [ ] Modifier le switch case pour WhatsApp

### Frontend
- [ ] Créer `src/components/whatsapp/WhatsAppContactManager.tsx`
- [ ] Modifier `src/components/CreatePostPage.tsx`
- [ ] Ajouter sélection de destinataires
- [ ] Afficher le nombre de messages à envoyer

### Configuration
- [ ] Ajouter variables d'environnement `.env`
- [ ] Configurer Vercel environment variables
- [ ] Obtenir WhatsApp Business credentials

### Tests
- [ ] Tester création de contact
- [ ] Tester création de liste de diffusion
- [ ] Tester envoi message texte
- [ ] Tester envoi image
- [ ] Tester envoi à multiple destinataires

### Documentation
- [ ] Mettre à jour README
- [ ] Documenter la configuration WhatsApp
- [ ] Ajouter guide utilisateur

---

## 📚 Ressources

- [WhatsApp Business API Docs](https://developers.facebook.com/docs/whatsapp/cloud-api)
- [Message Templates](https://developers.facebook.com/docs/whatsapp/business-management-api/message-templates)
- [Pricing](https://developers.facebook.com/docs/whatsapp/pricing)
- [Best Practices](https://developers.facebook.com/docs/whatsapp/best-practices)

---

## 🎯 Conclusion

L'implémentation complète de WhatsApp nécessite **3-4 heures de travail** en raison de sa nature différente des autres plateformes.

**Recommandation :** Commencer par l'Option A (Liste de Diffusion) qui offre le meilleur compromis entre fonctionnalité et conformité aux règles WhatsApp Business.

---

*Document créé le 23 décembre 2025 - Claude Code*
