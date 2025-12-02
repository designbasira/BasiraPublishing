/**
 * Composant de suggestions de hashtags
 *
 * Affiche et permet de sélectionner des hashtags suggérés par l'IA
 */

import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useHashtags } from '../../hooks/useAI';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import {
  Loader2,
  Hash,
  TrendingUp,
  AlertTriangle,
  Plus,
  X,
  Copy,
  Sparkles,
} from 'lucide-react';

interface HashtagSuggestionsProps {
  content: string;
  platform?: string;
  selectedHashtags: string[];
  onHashtagsChange: (hashtags: string[]) => void;
  maxHashtags?: number;
}

export function HashtagSuggestions({
  content,
  platform = 'instagram',
  selectedHashtags,
  onHashtagsChange,
  maxHashtags = 30,
}: HashtagSuggestionsProps) {
  const { t } = useTranslation();
  const [customHashtag, setCustomHashtag] = useState('');

  const {
    analysis,
    trending,
    isLoading,
    error,
    analyzeContent,
    fetchTrending,
    checkBanned,
  } = useHashtags(platform);

  // Analyser le contenu quand il change
  useEffect(() => {
    if (content && content.length > 10) {
      const timeoutId = setTimeout(() => {
        analyzeContent(content, selectedHashtags);
      }, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [content, selectedHashtags, analyzeContent]);

  // Charger les tendances au montage
  useEffect(() => {
    fetchTrending();
  }, [fetchTrending]);

  const handleAddHashtag = (tag: string) => {
    const cleanTag = tag.replace('#', '').toLowerCase();
    if (!selectedHashtags.includes(cleanTag) && selectedHashtags.length < maxHashtags) {
      onHashtagsChange([...selectedHashtags, cleanTag]);
    }
  };

  const handleRemoveHashtag = (tag: string) => {
    onHashtagsChange(selectedHashtags.filter(t => t !== tag));
  };

  const handleAddCustom = () => {
    if (customHashtag.trim()) {
      handleAddHashtag(customHashtag);
      setCustomHashtag('');
    }
  };

  const handleCopyAll = () => {
    const text = selectedHashtags.map(t => `#${t}`).join(' ');
    navigator.clipboard.writeText(text);
  };

  const handleUseBestCombination = () => {
    if (analysis?.bestCombination) {
      onHashtagsChange(analysis.bestCombination);
    }
  };

  const getPopularityColor = (popularity: string) => {
    switch (popularity) {
      case 'viral': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Hash className="h-5 w-5 text-primary" />
          {t('hashtags.title', 'Hashtags')}
        </CardTitle>
        <CardDescription>
          {t('hashtags.description', 'Sélectionnez les hashtags pour votre publication')}
          {' '}({selectedHashtags.length}/{maxHashtags})
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Selected hashtags */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium">
              {t('hashtags.selected', 'Hashtags sélectionnés')}
            </label>
            {selectedHashtags.length > 0 && (
              <Button variant="ghost" size="sm" onClick={handleCopyAll}>
                <Copy className="h-4 w-4 mr-1" />
                {t('hashtags.copyAll', 'Copier')}
              </Button>
            )}
          </div>
          <div className="flex flex-wrap gap-2 min-h-[40px] p-2 border rounded-lg bg-muted/30">
            {selectedHashtags.length === 0 ? (
              <span className="text-muted-foreground text-sm">
                {t('hashtags.noSelected', 'Aucun hashtag sélectionné')}
              </span>
            ) : (
              selectedHashtags.map((tag) => (
                <Badge
                  key={tag}
                  variant={checkBanned(tag) ? 'destructive' : 'default'}
                  className="cursor-pointer"
                  onClick={() => handleRemoveHashtag(tag)}
                >
                  #{tag}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              ))
            )}
          </div>
        </div>

        {/* Custom hashtag input */}
        <div className="flex gap-2">
          <Input
            value={customHashtag}
            onChange={(e) => setCustomHashtag(e.target.value.replace(/[^a-zA-Z0-9àâäéèêëïîôùûüç]/g, ''))}
            placeholder={t('hashtags.addCustom', 'Ajouter un hashtag...')}
            onKeyDown={(e) => e.key === 'Enter' && handleAddCustom()}
          />
          <Button onClick={handleAddCustom} size="icon" variant="outline">
            <Plus className="h-4 w-4" />
          </Button>
        </div>

        {/* Warnings */}
        {analysis?.warnings && analysis.warnings.length > 0 && (
          <div className="p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
            {analysis.warnings.map((warning, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-yellow-700 dark:text-yellow-400">
                <AlertTriangle className="h-4 w-4" />
                {warning}
              </div>
            ))}
          </div>
        )}

        {/* Best combination button */}
        {analysis?.bestCombination && analysis.bestCombination.length > 0 && (
          <Button
            variant="outline"
            className="w-full"
            onClick={handleUseBestCombination}
          >
            <Sparkles className="h-4 w-4 mr-2" />
            {t('hashtags.useBest', 'Utiliser la meilleure combinaison')}
            <Badge variant="secondary" className="ml-2">
              {analysis.bestCombination.length} hashtags
            </Badge>
          </Button>
        )}

        {/* Tabs for suggestions */}
        <Tabs defaultValue="suggested" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="suggested">
              {t('hashtags.suggested', 'Suggérés')}
            </TabsTrigger>
            <TabsTrigger value="trending">
              <TrendingUp className="h-4 w-4 mr-1" />
              {t('hashtags.trending', 'Tendance')}
            </TabsTrigger>
            <TabsTrigger value="categories">
              {t('hashtags.categories', 'Catégories')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="suggested" className="mt-4">
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : analysis?.hashtags && analysis.hashtags.length > 0 ? (
              <ScrollArea className="h-[200px]">
                <div className="flex flex-wrap gap-2">
                  {analysis.hashtags.map((suggestion) => (
                    <Badge
                      key={suggestion.tag}
                      variant={selectedHashtags.includes(suggestion.tag) ? 'default' : 'outline'}
                      className="cursor-pointer hover:bg-primary/20 transition-colors"
                      onClick={() => {
                        if (selectedHashtags.includes(suggestion.tag)) {
                          handleRemoveHashtag(suggestion.tag);
                        } else {
                          handleAddHashtag(suggestion.tag);
                        }
                      }}
                    >
                      <span
                        className={`w-2 h-2 rounded-full mr-1 ${getPopularityColor(suggestion.popularity)}`}
                      />
                      #{suggestion.tag}
                      <span className="ml-1 text-xs opacity-60">
                        {suggestion.relevanceScore.toFixed(0)}%
                      </span>
                    </Badge>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <p className="text-center text-muted-foreground p-4">
                {t('hashtags.noSuggestions', 'Ajoutez du contenu pour obtenir des suggestions')}
              </p>
            )}
          </TabsContent>

          <TabsContent value="trending" className="mt-4">
            {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-6 w-6 animate-spin" />
              </div>
            ) : trending.length > 0 ? (
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {trending.slice(0, 15).map((item) => (
                    <div
                      key={item.tag}
                      className="flex items-center justify-between p-2 rounded hover:bg-muted/50 cursor-pointer"
                      onClick={() => handleAddHashtag(item.tag)}
                    >
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">#{item.tag}</Badge>
                        {item.growth === 'rising' && (
                          <TrendingUp className="h-4 w-4 text-green-500" />
                        )}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        Score: {item.trendScore}
                      </span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <p className="text-center text-muted-foreground p-4">
                {t('hashtags.noTrending', 'Aucune tendance disponible')}
              </p>
            )}
          </TabsContent>

          <TabsContent value="categories" className="mt-4">
            {analysis?.categories && analysis.categories.length > 0 ? (
              <ScrollArea className="h-[200px]">
                <div className="space-y-4">
                  {analysis.categories.map((category) => (
                    <div key={category.name} className="space-y-2">
                      <h4 className="text-sm font-medium capitalize">{category.name}</h4>
                      <div className="flex flex-wrap gap-2">
                        {category.tags.slice(0, 8).map((tag) => (
                          <Badge
                            key={tag}
                            variant={selectedHashtags.includes(tag) ? 'default' : 'outline'}
                            className="cursor-pointer"
                            onClick={() => {
                              if (selectedHashtags.includes(tag)) {
                                handleRemoveHashtag(tag);
                              } else {
                                handleAddHashtag(tag);
                              }
                            }}
                          >
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            ) : (
              <p className="text-center text-muted-foreground p-4">
                {t('hashtags.noCategories', 'Aucune catégorie détectée')}
              </p>
            )}
          </TabsContent>
        </Tabs>

        {error && (
          <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
            {error}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
