/**
 * Composant de génération de contenu par IA
 *
 * Interface utilisateur pour générer du contenu avec l'assistance de l'IA
 */

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useContentGeneration, useContentSuggestions } from '../../hooks/useAI';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Loader2, Sparkles, Copy, RefreshCw, Lightbulb, Wand2 } from 'lucide-react';

interface AIContentGeneratorProps {
  onContentGenerated?: (content: string) => void;
  initialPrompt?: string;
  platform?: string;
}

export function AIContentGenerator({
  onContentGenerated,
  initialPrompt = '',
  platform: initialPlatform = 'instagram',
}: AIContentGeneratorProps) {
  const { t } = useTranslation();
  const [prompt, setPrompt] = useState(initialPrompt);
  const [platform, setPlatform] = useState(initialPlatform);
  const [tone, setTone] = useState<string>('casual');
  const [includeHashtags, setIncludeHashtags] = useState(true);
  const [includeEmojis, setIncludeEmojis] = useState(true);

  const { isGenerating, error, result, generate, generateVariants, clear } = useContentGeneration();
  const { suggestions, isLoading: loadingSuggestions } = useContentSuggestions(result?.content || '');

  const handleGenerate = async () => {
    const response = await generate({
      prompt,
      platform: platform as any,
      tone: tone as any,
      includeHashtags,
      includeEmojis,
      language: 'fr',
    });

    if (response && onContentGenerated) {
      onContentGenerated(response.content);
    }
  };

  const handleCopy = () => {
    if (result?.content) {
      navigator.clipboard.writeText(result.content);
    }
  };

  const handleUseContent = () => {
    if (result?.content && onContentGenerated) {
      onContentGenerated(result.content);
    }
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            {t('ai.contentGenerator', 'Générateur de contenu IA')}
          </CardTitle>
          <CardDescription>
            {t('ai.contentGeneratorDesc', 'Décrivez votre idée et laissez l\'IA créer le contenu pour vous')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Prompt input */}
          <div className="space-y-2">
            <label className="text-sm font-medium">
              {t('ai.yourIdea', 'Votre idée')}
            </label>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t('ai.ideaPlaceholder', 'Ex: Un post motivant pour commencer la semaine...')}
              className="min-h-[100px]"
            />
          </div>

          {/* Options */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t('ai.platform', 'Plateforme')}
              </label>
              <Select value={platform} onValueChange={setPlatform}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="instagram">Instagram</SelectItem>
                  <SelectItem value="facebook">Facebook</SelectItem>
                  <SelectItem value="twitter">Twitter/X</SelectItem>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                  <SelectItem value="tiktok">TikTok</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                {t('ai.tone', 'Ton')}
              </label>
              <Select value={tone} onValueChange={setTone}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="professional">{t('ai.toneProfessional', 'Professionnel')}</SelectItem>
                  <SelectItem value="casual">{t('ai.toneCasual', 'Décontracté')}</SelectItem>
                  <SelectItem value="humorous">{t('ai.toneHumorous', 'Humoristique')}</SelectItem>
                  <SelectItem value="inspiring">{t('ai.toneInspiring', 'Inspirant')}</SelectItem>
                  <SelectItem value="educational">{t('ai.toneEducational', 'Éducatif')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Toggles */}
          <div className="flex gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={includeHashtags}
                onChange={(e) => setIncludeHashtags(e.target.checked)}
                className="rounded"
              />
              {t('ai.includeHashtags', 'Inclure des hashtags')}
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={includeEmojis}
                onChange={(e) => setIncludeEmojis(e.target.checked)}
                className="rounded"
              />
              {t('ai.includeEmojis', 'Inclure des emojis')}
            </label>
          </div>

          {/* Generate button */}
          <Button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isGenerating}
            className="w-full"
          >
            {isGenerating ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('ai.generating', 'Génération en cours...')}
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-4 w-4" />
                {t('ai.generate', 'Générer le contenu')}
              </>
            )}
          </Button>

          {error && (
            <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Result */}
      {result && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center justify-between">
              {t('ai.generatedContent', 'Contenu généré')}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleCopy}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleGenerate()}>
                  <RefreshCw className="h-4 w-4" />
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-muted rounded-lg whitespace-pre-wrap">
              {result.content}
            </div>

            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{result.characterCount} caractères</span>
              <Badge variant={
                result.estimatedEngagement === 'high' ? 'default' :
                  result.estimatedEngagement === 'medium' ? 'secondary' : 'outline'
              }>
                Engagement: {result.estimatedEngagement}
              </Badge>
            </div>

            {result.hashtags && result.hashtags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {result.hashtags.map((tag, i) => (
                  <Badge key={i} variant="secondary">
                    #{tag}
                  </Badge>
                ))}
              </div>
            )}

            <Button onClick={handleUseContent} className="w-full">
              {t('ai.useContent', 'Utiliser ce contenu')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Suggestions */}
      {result && suggestions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              {t('ai.suggestions', 'Suggestions d\'amélioration')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingSuggestions ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t('ai.analyzing', 'Analyse en cours...')}
              </div>
            ) : (
              <ul className="space-y-2">
                {suggestions.map((suggestion, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Badge variant={
                      suggestion.priority === 'high' ? 'destructive' :
                        suggestion.priority === 'medium' ? 'default' : 'secondary'
                    } className="shrink-0 mt-0.5">
                      {suggestion.type}
                    </Badge>
                    <div>
                      <p>{suggestion.suggestion}</p>
                      <p className="text-muted-foreground text-xs">{suggestion.reason}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
