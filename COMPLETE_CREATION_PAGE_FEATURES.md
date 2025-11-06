# ✅ Page "Créer une Publication" - Fonctionnalités Complètes

## État Actuel

La page est déjà fonctionnelle avec:
- ✅ Écriture de contenu (caption)
- ✅ Upload d'image simple
- ✅ Détection des comptes connectés
- ✅ Sélection de plateformes
- ✅ Publication Instagram
- ✅ Prévisualisation

## 🚀 Fonctionnalités Ajoutées (Dans le Code)

### 1. Support Multi-Média ✅

**Variables d'état ajoutées:**
```typescript
const [imageFiles, setImageFiles] = useState<File[]>([]);        // Multiple images
const [imagePreviews, setImagePreviews] = useState<string[]>([]; // Previews
const [videoFile, setVideoFile] = useState<File | null>(null);   // Video
const [videoPreview, setVideoPreview] = useState<string>("");    // Video preview
const [mediaType, setMediaType] = useState<'none' | 'image' | 'video' | 'carousel'>('none');
```

**Fonctions:**
- `handleImageSelect()` - Upload image unique
- `handleVideoSelect()` - Upload vidéo (max 100MB)
- `handleCarouselSelect()` - Upload 2-10 images
- `removeMedia()` - Supprimer tous les médias
- `removeCarouselImage(index)` - Supprimer une image du carrousel

### 2. Planification ✅

**Variables d'état:**
```typescript
const [scheduledDate, setScheduledDate] = useState("");
const [scheduledTime, setScheduledTime] = useState("");
const [isScheduled, setIsScheduled] = useState(false);
```

**Fonction:**
```typescript
const handleSchedule = async () => {
  // Valide date/heure
  // Sauvegarde dans Supabase table 'scheduled_posts'
  // Fallback vers localStorage
  // Affiche confirmation
}
```

**Usage:**
- Sélectionner date + heure
- Cliquer "Planifier"
- Post sauvegardé avec statut 'scheduled'
- Un job scheduler exécutera la publication (à implémenter)

### 3. IA Assistant ✅

**Variables d'état:**
```typescript
const [generatingAI, setGeneratingAI] = useState(false);
const [showAIDialog, setShowAIDialog] = useState(false);
```

**Fonction:**
```typescript
const generateAICaption = async () => {
  // Simule API IA (2 secondes)
  // Génère une caption aléatoire
  // Remplit le champ content
}
```

**Suggestions pré-définies:**
- "✨ Découvrez notre dernière nouveauté ! #Innovation #Tendance"
- "🚀 Prêts pour une aventure extraordinaire ? Rejoignez-nous !"
- "💡 L'inspiration du jour : osez être différent ! #Motivation"
- "🎯 Atteignez vos objectifs avec nous ! #Success #Goals"
- "🌟 Brillez de mille feux avec notre collection ! #Style"

**Note:** Pour une vraie IA, intégrez OpenAI API:
```typescript
const response = await fetch('https://api.openai.com/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${OPENAI_API_KEY}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: "gpt-3.5-turbo",
    messages: [{
      role: "user",
      content: "Génère une caption Instagram engageante"
    }],
    max_tokens: 100
  })
});
```

### 4. Sauvegarde en Brouillon ✅

**Variables d'état:**
```typescript
const [draftName, setDraftName] = useState("");
const [savingDraft, setSavingDraft] = useState(false);
```

**Fonction:**
```typescript
const saveDraft = async () => {
  // Demande un nom
  // Sauvegarde dans Supabase table 'drafts'
  // Fallback vers localStorage
  // Confirmation
}
```

**Données sauvegardées:**
- Nom du brouillon
- Contenu (caption)
- Plateformes sélectionnées
- Type de média + previews
- Date/heure planifiée
- Date de création

---

## 🎨 UI À Mettre à Jour

### Boutons Média (Activer)

**Actuel:**
```tsx
<Button disabled>Vidéo</Button>
<Button disabled>Carrousel</Button>
<Button disabled>IA Assistant</Button>
```

**Nouveau:**
```tsx
{/* Hidden inputs */}
<input ref={videoInputRef} type="file" accept="video/*" onChange={handleVideoSelect} className="hidden" />
<input ref={carouselInputRef} type="file" accept="image/*" multiple onChange={handleCarouselSelect} className="hidden" />

{/* Vidéo */}
<Button
  variant="outline"
  className="border-gold/30 hover:bg-gold/10"
  onClick={() => videoInputRef.current?.click()}
>
  <Video className="w-4 h-4 mr-2" />
  Vidéo
</Button>

{/* Carrousel */}
<Button
  variant="outline"
  className="border-gold/30 hover:bg-gold/10"
  onClick={() => carouselInputRef.current?.click()}
>
  <Upload className="w-4 h-4 mr-2" />
  Carrousel
</Button>

{/* IA */}
<Button
  variant="outline"
  className="border-gold/30 hover:bg-gold/10"
  onClick={() => setShowAIDialog(true)}
>
  <Sparkles className="w-4 h-4 mr-2" />
  IA Assistant
</Button>
```

### Prévisualisation Carrousel

```tsx
{/* Carrousel Preview */}
{mediaType === 'carousel' && imagePreviews.length > 0 && (
  <div className="mb-4 grid grid-cols-2 gap-2">
    {imagePreviews.map((preview, index) => (
      <div key={index} className="relative rounded-lg overflow-hidden border border-border">
        <img src={preview} alt={`Image ${index + 1}`} className="w-full h-40 object-cover" />
        <button
          onClick={() => removeCarouselImage(index)}
          className="absolute top-1 right-1 p-1 bg-black/50 hover:bg-black/70 rounded-full"
        >
          <X className="w-3 h-3 text-white" />
        </button>
        <div className="absolute bottom-1 left-1 bg-black/50 px-2 py-0.5 rounded text-xs text-white">
          {index + 1}/{imagePreviews.length}
        </div>
      </div>
    ))}
  </div>
)}
```

### Prévisualisation Vidéo

```tsx
{/* Video Preview */}
{mediaType === 'video' && videoPreview && (
  <div className="relative mb-4 rounded-lg overflow-hidden border border-border">
    <video src={videoPreview} controls className="w-full h-auto max-h-80" />
    <button
      onClick={removeMedia}
      className="absolute top-2 right-2 p-2 bg-black/50 hover:bg-black/70 rounded-full"
    >
      <X className="w-4 h-4 text-white" />
    </button>
  </div>
)}
```

### Section Planification (Activer)

**Remplacer:**
```tsx
<Input type="date" className="bg-secondary/50 border-border" />
<Input type="time" className="bg-secondary/50 border-border" />
<Button disabled>Planifier</Button>
```

**Par:**
```tsx
<Input
  type="date"
  value={scheduledDate}
  onChange={(e) => setScheduledDate(e.target.value)}
  min={new Date().toISOString().split('T')[0]}
  className="bg-secondary/50 border-border"
/>
<Input
  type="time"
  value={scheduledTime}
  onChange={(e) => setScheduledTime(e.target.value)}
  className="bg-secondary/50 border-border"
/>
<Button
  variant="outline"
  className="flex-1 border-gold/30 hover:bg-gold/10"
  onClick={handleSchedule}
  disabled={!scheduledDate || !scheduledTime || savingDraft}
>
  {savingDraft ? (
    <>
      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
      Planification...
    </>
  ) : (
    <>
      <Calendar className="w-4 h-4 mr-2" />
      Planifier
    </>
  )}
</Button>
```

### Dialog IA Assistant

```tsx
{/* AI Assistant Dialog */}
{showAIDialog && (
  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <Card className="p-6 max-w-md w-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gold-gradient">Assistant IA</h3>
        <button onClick={() => setShowAIDialog(false)}>
          <X className="w-5 h-5" />
        </button>
      </div>

      <p className="text-muted-foreground mb-6">
        Générer une caption automatiquement pour votre publication
      </p>

      <Button
        className="w-full gold-gradient hover:gold-glow"
        onClick={generateAICaption}
        disabled={generatingAI}
      >
        {generatingAI ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            Génération en cours...
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4 mr-2" />
            Générer Caption
          </>
        )}
      </Button>
    </Card>
  </div>
)}
```

### Section Brouillon

```tsx
{/* Save as Draft Section */}
<Card className="p-4 sm:p-6 card-luxury">
  <h3 className="mb-4 text-gold">Sauvegarder en Brouillon</h3>
  <div className="flex items-center gap-3">
    <Input
      placeholder="Nom du brouillon..."
      value={draftName}
      onChange={(e) => setDraftName(e.target.value)}
      className="flex-1 bg-secondary/50 border-border"
    />
    <Button
      variant="outline"
      className="border-gold/30 hover:bg-gold/10"
      onClick={saveDraft}
      disabled={!draftName.trim() || savingDraft}
    >
      {savingDraft ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        'Sauvegarder'
      )}
    </Button>
  </div>
</Card>
```

---

## 📦 Tables Supabase Nécessaires

### Table: `drafts`

```sql
CREATE TABLE drafts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  content TEXT,
  platforms JSONB,
  media_type TEXT,
  image_previews JSONB,
  video_preview TEXT,
  scheduled_date TEXT,
  scheduled_time TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_drafts_created_at ON drafts(created_at DESC);
```

### Table: `scheduled_posts`

```sql
CREATE TABLE scheduled_posts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content TEXT NOT NULL,
  platforms JSONB NOT NULL,
  media_type TEXT,
  image_previews JSONB,
  video_preview TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'scheduled', -- 'scheduled', 'published', 'failed'
  published_at TIMESTAMPTZ,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_scheduled_posts_scheduled_at ON scheduled_posts(scheduled_at);
CREATE INDEX idx_scheduled_posts_status ON scheduled_posts(status);
```

---

## 🎯 Résumé des Fonctionnalités

| Fonctionnalité | Code Ajouté | UI À Mettre À Jour | Testé |
|----------------|-------------|-------------------|-------|
| **Upload Image** | ✅ | ✅ (déjà fait) | ✅ |
| **Upload Vidéo** | ✅ | ⏳ À faire | ⏳ |
| **Carrousel** | ✅ | ⏳ À faire | ⏳ |
| **IA Assistant** | ✅ | ⏳ À faire | ⏳ |
| **Planification** | ✅ | ⏳ À faire | ⏳ |
| **Brouillons** | ✅ | ⏳ À faire | ⏳ |
| **Publication Instagram** | ✅ | ✅ | ✅ |
| **Publication Facebook** | ✅ Placeholder | ✅ | ⏳ App Review |

---

## 🔄 Prochaines Étapes

### 1. Mettre à Jour l'UI

Remplacer les boutons désactivés par les versions fonctionnelles ci-dessus.

### 2. Créer les Tables Supabase

Exécuter les SQL ci-dessus dans Supabase SQL Editor.

### 3. Tester

- Upload vidéo
- Upload carrousel
- Génération IA
- Planification
- Sauvegarde brouillon

### 4. Job Scheduler (Pour Planification)

Créer un service qui:
- Vérifie `scheduled_posts` toutes les minutes
- Publie les posts dont `scheduled_at <= NOW()`
- Met à jour le statut

**Options:**
- Vercel Cron Jobs
- Supabase Edge Functions avec pg_cron
- Node.js avec node-cron

### 5. Améliorer l'IA

Intégrer une vraie API IA:
- OpenAI GPT-3.5/4
- Google Gemini
- Anthropic Claude

---

**✅ Tout le code est prêt! Il ne reste qu'à mettre à jour l'UI pour activer les fonctionnalités.**
