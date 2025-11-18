# 📋 Implémentation des Pages Légales - Suivi de Progression

**Date de début :** 17 janvier 2025
**Objectif :** Implémenter toutes les pages légales requises par les 12 réseaux sociaux

---

## ✅ COMPLÉTÉ (40%)

### 1. Configuration et Données

#### ✅ `src/config/company-info.ts` - Constantes de l'entreprise
Fichier créé avec toutes les informations légales :
- Nom de l'entreprise : BasiraPublishing
- Adresse : JERUK RT. 03 RW. 11 TEPUS, YOGYAKARTA, INDONESIA 55881
- Business Number : 1000000006838488
- Contact : contact@basirapublishing.com / +6285775094497
- Responsable : Soule Saidou
- Description complète du service
- Liste des 12 plateformes intégrées
- Données collectées et utilisées
- Pays d'opération (18 pays)
- Langues supportées (9 langues)
- Conformité RGPD et chiffrement

### 2. Traductions (Français uniquement pour l'instant)

#### ✅ `src/locales/fr.json` - Section `legal` ajoutée
Traductions françaises complètes pour :
- **Politique de Confidentialité** (`privacy_policy`)
  - Introduction
  - Plateformes intégrées (12 réseaux)
  - Données collectées (4 catégories)
  - Utilisation des données
  - Stockage et sécurité
  - Droits RGPD
  - Partage avec tiers
  - Cookies
  - Transferts internationaux
  - Protection des mineurs
  - Modifications
  - Contact

- **Conditions d'Utilisation** (`terms_of_service`)
  - Acceptation des conditions
  - Description du service
  - Compte utilisateur
  - Utilisation acceptable
  - Propriété intellectuelle
  - Plateformes tierces
  - Abonnements et paiements
  - Résiliation
  - Limitation de responsabilité
  - Sécurité des données
  - Modifications
  - Droit applicable
  - Contact

- **Instructions de Suppression** (`data_deletion`)
  - 3 méthodes de suppression
  - Données supprimées
  - Délais
  - Informations conservées
  - Révocation accès réseaux sociaux
  - Contact

- **Support** (`support`)
  - Méthodes de contact
  - Formulaire de contact
  - Informations légales

- **À Propos** (`about`)
  - Mission et vision
  - 12 plateformes
  - Fonctionnalités
  - Technologie
  - Public cible
  - Valeurs
  - Statistiques
  - Équipe
  - CTA contact

- **Cookie Consent** (`cookie_consent`)
  - Message
  - Boutons (Accepter, Refuser, Paramètres)

### 3. Pages React

#### ✅ `src/pages/legal/PrivacyPolicyPage.tsx` - Politique de Confidentialité
Page complète avec :
- Header avec icône Shield et dernière mise à jour
- 12 sections (cards) avec animations Framer Motion
- Icônes lucide-react pour chaque section
- Design cohérent avec le style de l'app (gold-gradient, card-luxury)
- Responsive et accessible
- Intégration react-i18next

#### ✅ `src/pages/legal/TermsOfServicePage.tsx` - Conditions d'Utilisation
Page complète avec :
- Header avec icône FileText
- 11 sections (cards) avec animations
- Code couleur pour alertes (rouge = interdit, jaune = attention)
- Design cohérent avec Privacy Policy
- Responsive et accessible

---

## 🚧 EN COURS / À COMPLÉTER (60%)

### 4. Pages React Restantes

#### ❌ `src/pages/legal/DataDeletionInstructionsPage.tsx`
**À créer - Urgent** (requis par Facebook/Instagram App Review)
- Page avec 3 méthodes de suppression
- Formulaire ou lien vers endpoint /data-deletion
- Instructions pour révoquer accès sur chaque plateforme
- Délais et informations conservées

**Structure suggérée :**
```tsx
import { Trash2, Mail, Settings, Clock } from "lucide-react";
// 1. Header
// 2. 3 méthodes de suppression (cards)
// 3. Données supprimées (liste)
// 4. Délais de suppression (timeline)
// 5. Révocation accès réseaux (links)
// 6. Contact
```

#### ❌ `src/pages/legal/SupportPage.tsx`
**À créer - Important**
- Formulaire de contact avec validation
- Informations de contact (email, téléphone)
- Lien vers FAQ
- Informations légales de l'entreprise

**Structure suggérée :**
```tsx
import { Mail, Phone, MessageSquare, Send } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
// Formulaire avec useState pour name, email, subject, message
// Validation + envoi (Supabase ou API)
// Toast success/error
```

#### ❌ `src/pages/legal/AboutPage.tsx`
**À créer - Important**
- Mission et vision
- 12 plateformes intégrées (grille avec icônes)
- Fonctionnalités principales
- Stack technique
- Valeurs (4 cards)
- Statistiques
- Section équipe (founder)
- CTA contact

**Structure suggérée :**
```tsx
import { Target, Eye, Globe, Code, Heart } from "lucide-react";
// Sections avec animations progressives
// Grid 2x2 pour valeurs
// Stats en badges
```

### 5. API Endpoint

#### ❌ `src/pages/DataDeletionCallbackPage.tsx` ou route `/data-deletion`
**Urgent - Facebook/Instagram requis**

**Ce qui doit être fait :**
1. Créer une page accessible publiquement à `/data-deletion`
2. Formulaire demandant :
   - Email de l'utilisateur
   - Confirmation de suppression
3. Endpoint backend (Supabase Edge Function ou API route) :
   - Vérifie l'utilisateur existe
   - Envoie email de confirmation
   - Marque le compte pour suppression (flag dans DB)
   - Supprime données après délai (30 jours)
4. Retourne `confirmation_code` à l'utilisateur
5. Enregistrer cette URL dans Facebook Developer Portal (App Review)

**URL à enregistrer :**
```
https://basirapublishing.com/data-deletion
```

**Endpoint côté serveur (exemple Supabase Edge Function) :**
```typescript
// supabase/functions/data-deletion-request/index.ts
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from '@supabase/supabase-js';

serve(async (req) => {
  const { email } = await req.json();

  // 1. Vérifier utilisateur existe
  const supabase = createClient(/* ... */);
  const { data: user } = await supabase
    .from('users')
    .select('id, email')
    .eq('email', email)
    .single();

  if (!user) {
    return new Response(JSON.stringify({ error: 'User not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  // 2. Créer une demande de suppression
  const confirmationCode = crypto.randomUUID();
  await supabase.from('deletion_requests').insert({
    user_id: user.id,
    confirmation_code: confirmationCode,
    status: 'pending',
    requested_at: new Date().toISOString()
  });

  // 3. Envoyer email de confirmation
  // (utiliser service d'email comme SendGrid)

  // 4. Retourner code de confirmation
  return new Response(JSON.stringify({
    url: `https://basirapublishing.com/deletion-status?code=${confirmationCode}`,
    confirmation_code: confirmationCode
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
});
```

### 6. Cookie Consent Banner

#### ❌ `src/components/CookieConsentBanner.tsx`
**À créer - Requis RGPD**

**Fonctionnalités :**
- Affichage au premier chargement si pas de choix sauvegardé
- Boutons : Accepter, Refuser, Paramètres
- Sauvegarde dans localStorage : `basirapublishing_cookie_consent`
- Position : fixe en bas de page
- Animation d'entrée
- Lien vers Privacy Policy

**Code suggéré :**
```tsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Cookie, X } from 'lucide-react';
import { Button } from './ui/button';
import { Link } from 'react-router-dom';

const CONSENT_KEY = 'basirapublishing_cookie_consent';

export function CookieConsentBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem(CONSENT_KEY);
    if (!consent) {
      setShow(true);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setShow(false);
  };

  const handleDecline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setShow(false);
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-background border-t border-gold/30 shadow-lg"
        >
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3 flex-1">
              <Cookie className="w-6 h-6 text-gold" />
              <p className="text-sm text-foreground/80">
                {t('legal.cookie_consent.message')}
                <Link to="/privacy-policy" className="text-gold hover:underline ml-1">
                  {t('legal.cookie_consent.learn_more')}
                </Link>
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleDecline}>
                {t('legal.cookie_consent.decline')}
              </Button>
              <Button className="gold-gradient" onClick={handleAccept}>
                {t('legal.cookie_consent.accept')}
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

### 7. Footer avec Liens Légaux

#### ❌ Modifier `src/components/Footer.tsx` (ou créer si n'existe pas)
**À modifier/créer**

Ajouter une section "Légal" dans le footer avec liens vers :
- `/privacy-policy` - Politique de Confidentialité
- `/terms-of-service` - Conditions d'Utilisation
- `/data-deletion-instructions` - Suppression de Données
- `/support` - Support
- `/about` - À Propos

**Structure suggérée :**
```tsx
<footer className="bg-background border-t border-border py-12">
  <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
    {/* Colonne 1: Logo + Tagline */}
    <div>
      <h3 className="text-gold font-bold text-xl mb-2">BasiraPublishing</h3>
      <p className="text-muted-foreground text-sm">{t('landing.footer.tagline')}</p>
    </div>

    {/* Colonne 2: Produit */}
    <div>
      <h4 className="font-semibold text-foreground mb-4">{t('landing.footer.product')}</h4>
      <ul className="space-y-2 text-sm">
        <li><Link to="/#features" className="text-muted-foreground hover:text-gold">Fonctionnalités</Link></li>
        <li><Link to="/#pricing" className="text-muted-foreground hover:text-gold">Tarifs</Link></li>
      </ul>
    </div>

    {/* Colonne 3: Ressources */}
    <div>
      <h4 className="font-semibold text-foreground mb-4">{t('landing.footer.resources')}</h4>
      <ul className="space-y-2 text-sm">
        <li><Link to="/support" className="text-muted-foreground hover:text-gold">Support</Link></li>
        <li><Link to="/about" className="text-muted-foreground hover:text-gold">À Propos</Link></li>
      </ul>
    </div>

    {/* Colonne 4: Légal */}
    <div>
      <h4 className="font-semibold text-foreground mb-4">{t('landing.footer.legal')}</h4>
      <ul className="space-y-2 text-sm">
        <li><Link to="/privacy-policy" className="text-muted-foreground hover:text-gold">Confidentialité</Link></li>
        <li><Link to="/terms-of-service" className="text-muted-foreground hover:text-gold">CGU</Link></li>
        <li><Link to="/data-deletion-instructions" className="text-muted-foreground hover:text-gold">Suppression de données</Link></li>
      </ul>
    </div>
  </div>

  <div className="max-w-6xl mx-auto px-6 mt-8 pt-8 border-t border-border">
    <p className="text-center text-muted-foreground text-sm">
      {t('landing.footer.copyright')}
    </p>
  </div>
</footer>
```

### 8. Routes

#### ❌ Modifier `src/App.tsx`
**À modifier**

Ajouter les routes pour les pages légales :

```tsx
import { PrivacyPolicyPage } from './pages/legal/PrivacyPolicyPage';
import { TermsOfServicePage } from './pages/legal/TermsOfServicePage';
import { DataDeletionInstructionsPage } from './pages/legal/DataDeletionInstructionsPage';
import { SupportPage } from './pages/legal/SupportPage';
import { AboutPage } from './pages/legal/AboutPage';

// Dans le <Routes>
<Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
<Route path="/terms-of-service" element={<TermsOfServicePage />} />
<Route path="/data-deletion-instructions" element={<DataDeletionInstructionsPage />} />
<Route path="/data-deletion" element={<DataDeletionCallbackPage />} />
<Route path="/support" element={<SupportPage />} />
<Route path="/about" element={<AboutPage />} />
```

### 9. Traductions (8 langues restantes)

#### ❌ Ajouter la section `legal` dans :
- `src/locales/en.json` (Anglais)
- `src/locales/es.json` (Espagnol)
- `src/locales/it.json` (Italien)
- `src/locales/pt-BR.json` (Portugais Brésil)
- `src/locales/id.json` (Indonésien)
- `src/locales/ja.json` (Japonais)
- `src/locales/ko.json` (Coréen)
- `src/locales/zh.json` (Chinois)

**Méthode rapide :**
1. Copier la structure de `fr.json` section `legal`
2. Traduire avec Google Translate ou DeepL
3. Affiner manuellement les traductions importantes
4. Vérifier cohérence terminologique

**Ou** Utiliser un script de traduction automatique (je peux vous en fournir un)

---

## 📊 Résumé de Progression

| Tâche | Status | Priorité |
|-------|--------|----------|
| Constantes entreprise | ✅ Complété | - |
| Traductions FR | ✅ Complété | - |
| Privacy Policy Page | ✅ Complété | - |
| Terms of Service Page | ✅ Complété | - |
| Data Deletion Instructions Page | ❌ À faire | 🔴 **URGENT** |
| Data Deletion Endpoint/Callback | ❌ À faire | 🔴 **URGENT** |
| Support Page | ❌ À faire | 🟡 Important |
| About Page | ❌ À faire | 🟡 Important |
| Cookie Consent Banner | ❌ À faire | 🟡 Important |
| Footer avec liens | ❌ À faire | 🟡 Important |
| Routes dans App.tsx | ❌ À faire | 🟡 Important |
| Traductions EN | ❌ À faire | 🟢 Normal |
| Traductions ES, IT, PT-BR | ❌ À faire | 🟢 Normal |
| Traductions ID, JA, KO, ZH | ❌ À faire | 🟢 Normal |

**Progression globale : 40% ✅ | 60% ❌**

---

## 🎯 Prochaines Étapes Recommandées

### Phase 1 (URGENT - Facebook/Instagram App Review)
1. Créer `DataDeletionInstructionsPage.tsx`
2. Créer endpoint `/data-deletion` avec callback
3. Créer table `deletion_requests` dans Supabase
4. Tester le flux complet de suppression
5. Enregistrer l'URL dans Facebook Developer Portal

### Phase 2 (Important - Conformité RGPD)
1. Créer `CookieConsentBanner.tsx`
2. L'ajouter dans `App.tsx` (après routes)
3. Tester affichage et sauvegarde localStorage

### Phase 3 (Amélioration UX)
1. Créer `SupportPage.tsx` avec formulaire
2. Créer `AboutPage.tsx`
3. Modifier/créer Footer avec liens
4. Ajouter toutes les routes dans `App.tsx`

### Phase 4 (Internationalisation)
1. Traduire section `legal` en anglais (priorité)
2. Traduire en espagnol, italien, portugais
3. Traduire en indonésien, japonais, coréen, chinois
4. Tester changement de langue sur pages légales

---

## 📝 URLs Finales à Configurer

Ces URLs doivent être enregistrées dans les Developer Portals :

| Réseau Social | Type de Document | URL |
|---------------|------------------|-----|
| **Facebook/Instagram** | Privacy Policy | `https://basirapublishing.com/privacy-policy` |
| **Facebook/Instagram** | Terms of Service | `https://basirapublishing.com/terms-of-service` |
| **Facebook/Instagram** | Data Deletion Instructions | `https://basirapublishing.com/data-deletion-instructions` |
| **Facebook/Instagram** | Data Deletion Callback | `https://basirapublishing.com/data-deletion` |
| **TikTok** | Privacy Policy | `https://basirapublishing.com/privacy-policy` |
| **TikTok** | Terms of Service | `https://basirapublishing.com/terms-of-service` |
| **Snapchat** | Privacy Policy | `https://basirapublishing.com/privacy-policy` |
| **Snapchat** | Terms of Service | `https://basirapublishing.com/terms-of-service` |
| **Tous** | Support/Contact | `https://basirapublishing.com/support` |

---

## 🛠️ Commandes Utiles

```bash
# Démarrer le serveur de développement
npm run dev

# Tester une page spécifique
# Ouvrir http://localhost:3000/privacy-policy

# Build de production
npm run build

# Déployer sur Vercel
vercel --prod
```

---

## ✅ Checklist Finale Avant App Review

Avant de soumettre votre demande App Review à Facebook/Instagram :

- [ ] Privacy Policy accessible publiquement
- [ ] Terms of Service accessible publiquement
- [ ] Data Deletion Instructions accessible publiquement
- [ ] Data Deletion Callback fonctionnel (retourne `confirmation_code`)
- [ ] Toutes les URLs configurées dans Facebook Developer Portal
- [ ] Cookie Consent Banner implémenté
- [ ] Footer avec tous les liens légaux
- [ ] Pages traduites au minimum en anglais et français
- [ ] Logo de l'app (1024x1024) prêt pour Facebook
- [ ] Vidéo de démo (30-60s) montrant le flux OAuth
- [ ] Business Verification complétée (si requis)

---

**Dernière mise à jour :** 17 janvier 2025
**Responsable :** Claude Agent
**Contact pour questions :** Session continuation requise
