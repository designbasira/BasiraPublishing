# Publications Programmees et Upload Rapide

## Date: 6 Decembre 2025

Ce document decrit les ameliorations apportees au systeme de publication.

---

## 1. Correction de l'Upload avec Barre de Progression

### Probleme
L'upload des fichiers restait bloque a 5% apres l'ajout de la barre de progression.

### Solution
Ajout des headers HTTP manquants dans `MediaService.ts`:

```typescript
xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
xhr.setRequestHeader('x-upsert', 'true');
```

### Fichiers modifies
- `src/services/MediaService.ts` - Ajout Content-Type et x-upsert headers

---

## 2. Upload Rapide pour Telegram (Base64 Direct)

### Probleme
L'upload etait lent car les images passaient par:
1. Navigateur -> Supabase Storage
2. Supabase Storage -> Telegram API

### Solution
Nouveau "fast path" qui envoie les images directement en base64:
1. Navigateur -> Edge Function -> Telegram API (une seule etape)

### Fonctionnement
- Si publication vers Telegram uniquement: utilise `media_base64`
- Si publication vers plusieurs plateformes: upload vers Supabase Storage puis utilise `media_urls`

### Fichiers modifies
- `src/components/CreatePostPage.tsx` - Detection Telegram-only et preparation base64
- `src/services/PublishService.ts` - Support `mediaBase64` dans l'interface
- `supabase/functions/publish-post/index.ts` - Traitement base64 pour Telegram
- `supabase/functions/telegram-publish/index.ts` - Upload multipart/form-data

---

## 3. Publications Programmees Automatiques

### Probleme
Les posts programmes n'etaient pas publies automatiquement. Il fallait un declencheur manuel.

### Solution
1. Creation d'une Edge Function `process-scheduled-posts`
2. Polling client-side toutes les 60 secondes depuis le dashboard
3. Migration SQL pour ajouter le statut `processing`

### Architecture

```
[Dashboard ouvert]
       |
       v (toutes les 60s)
[process-scheduled-posts Edge Function]
       |
       v
[Cherche posts avec status='scheduled' ET scheduled_at <= now]
       |
       v
[Appelle publish-post pour chaque post]
       |
       v
[Met a jour status='published' ou 'failed']
```

### Fichiers crees
- `supabase/functions/process-scheduled-posts/index.ts` - Edge Function principale
- `supabase/migrations/026_add_scheduled_posts_service_policy.sql` - Politique RLS

### Fichiers modifies
- `src/components/DashboardLayout.tsx` - Ajout du polling client-side

---

## 4. Correction Images dans Publications Programmees

### Probleme
Les images n'etaient pas envoyees lors de la publication des posts programmes.
Les images etaient stockees en base64 (data URLs) mais envoyees comme `media_urls`.

### Solution
`process-scheduled-posts` detecte maintenant le type d'URL:
- URLs HTTP/HTTPS -> `media_urls`
- Data URLs (base64) -> `media_base64`

### Code cle

```typescript
// Separate HTTP URLs from base64/data URLs
const httpUrls = allImages.filter((url: string) =>
  url && (url.startsWith('http://') || url.startsWith('https://'))
);
const base64Images = allImages.filter((url: string) =>
  url && url.startsWith('data:')
);

return {
  text: post.content,
  media_urls: httpUrls.length > 0 ? httpUrls : undefined,
  media_base64: base64Images.length > 0 ? base64Images : undefined,
  media_type: post.media_type,
};
```

---

## 5. Fuseau Horaire

### Comportement
- Les dates sont stockees en UTC dans la base de donnees
- Le navigateur convertit automatiquement en heure locale
- Un utilisateur a Paris voit l'heure de Paris
- Un utilisateur a Jakarta voit l'heure de Jakarta

### Code
```typescript
const scheduledDateTime = new Date(`${scheduledDate}T${scheduledTime}`);
// JavaScript convertit automatiquement en UTC pour le stockage
```

---

## Deploiement

### Edge Functions deployees
```bash
npx supabase functions deploy process-scheduled-posts --project-ref cyyahmwjvfnyqjbekaom
npx supabase functions deploy publish-post --project-ref cyyahmwjvfnyqjbekaom
npx supabase functions deploy telegram-publish --project-ref cyyahmwjvfnyqjbekaom
```

### Migrations appliquees
```bash
npm run db:migrate
```

### Frontend
```bash
npm run build
vercel --prod --yes
```

---

## Notes Importantes

### pg_cron non disponible
Le plan gratuit de Supabase n'inclut pas pg_cron. Le polling client-side est utilise comme alternative.
Pour un cron serveur fiable, il faudrait:
- Passer au plan Pro Supabase
- Ou utiliser un service externe (GitHub Actions, Vercel Cron, etc.)

### Supabase Project Reference
Le bon project ref est: `cyyahmwjvfnyqjbekaom`
URL: https://cyyahmwjvfnyqjbekaom.supabase.co
