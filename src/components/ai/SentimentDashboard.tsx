/**
 * Dashboard d'analyse de sentiment
 *
 * Affiche les résultats d'analyse de sentiment des commentaires
 */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useSentimentAnalysis } from '../../hooks/useAI';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { ScrollArea } from '../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Minus,
  MessageSquare,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  TrendingDown,
  Heart,
  Frown,
  Angry,
  Meh,
} from 'lucide-react';
import type { CommentAnalysis, SentimentReport } from '../../services/ai/SentimentService';

interface SentimentDashboardProps {
  comments?: { id: string; text: string; author?: string; timestamp?: Date }[];
  report?: SentimentReport;
  isLoading?: boolean;
}

export function SentimentDashboard({
  comments: rawComments,
  report: externalReport,
  isLoading: externalLoading,
}: SentimentDashboardProps) {
  const { t } = useTranslation();
  const {
    report: internalReport,
    comments: analyzedComments,
    isAnalyzing,
    analyzeComments,
  } = useSentimentAnalysis();

  const report = externalReport || internalReport;
  const isLoading = externalLoading || isAnalyzing;

  // Analyser les commentaires si fournis et pas encore analysés
  React.useEffect(() => {
    if (rawComments && rawComments.length > 0 && !externalReport) {
      analyzeComments(rawComments);
    }
  }, [rawComments, externalReport, analyzeComments]);

  const comments = useMemo(() => {
    if (externalReport?.priorityComments) {
      return externalReport.priorityComments;
    }
    return analyzedComments;
  }, [externalReport, analyzedComments]);

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <ThumbsUp className="h-4 w-4 text-green-500" />;
      case 'negative': return <ThumbsDown className="h-4 w-4 text-red-500" />;
      case 'mixed': return <Meh className="h-4 w-4 text-yellow-500" />;
      default: return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getEmotionIcon = (emotion: string) => {
    switch (emotion) {
      case 'joy': return <Heart className="h-4 w-4 text-pink-500" />;
      case 'sadness': return <Frown className="h-4 w-4 text-blue-500" />;
      case 'anger': return <Angry className="h-4 w-4 text-red-500" />;
      default: return <Meh className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">
              {t('sentiment.analyzing', 'Analyse des commentaires en cours...')}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!report) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center text-muted-foreground">
            <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t('sentiment.noData', 'Aucun commentaire à analyser')}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const totalComments = report.totalComments;
  const positivePercent = totalComments > 0
    ? (report.sentimentDistribution.positive / totalComments) * 100 : 0;
  const negativePercent = totalComments > 0
    ? (report.sentimentDistribution.negative / totalComments) * 100 : 0;
  const neutralPercent = totalComments > 0
    ? (report.sentimentDistribution.neutral / totalComments) * 100 : 0;

  return (
    <div className="space-y-4">
      {/* Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('sentiment.total', 'Total')}
                </p>
                <p className="text-2xl font-bold">{totalComments}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('sentiment.positive', 'Positifs')}
                </p>
                <p className="text-2xl font-bold text-green-500">
                  {positivePercent.toFixed(0)}%
                </p>
              </div>
              <ThumbsUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('sentiment.negative', 'Négatifs')}
                </p>
                <p className="text-2xl font-bold text-red-500">
                  {negativePercent.toFixed(0)}%
                </p>
              </div>
              <ThumbsDown className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  {t('sentiment.score', 'Score moyen')}
                </p>
                <p className="text-2xl font-bold">
                  {(report.averageScore * 100).toFixed(0)}
                </p>
              </div>
              {report.averageScore >= 0 ? (
                <TrendingUp className="h-8 w-8 text-green-500" />
              ) : (
                <TrendingDown className="h-8 w-8 text-red-500" />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sentiment Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>{t('sentiment.distribution', 'Distribution du sentiment')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-green-500">{t('sentiment.positive', 'Positif')}</span>
              <span>{positivePercent.toFixed(1)}%</span>
            </div>
            <Progress value={positivePercent} className="bg-green-100 [&>div]:bg-green-500" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">{t('sentiment.neutral', 'Neutre')}</span>
              <span>{neutralPercent.toFixed(1)}%</span>
            </div>
            <Progress value={neutralPercent} className="bg-gray-100 [&>div]:bg-gray-500" />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-red-500">{t('sentiment.negative', 'Négatif')}</span>
              <span>{negativePercent.toFixed(1)}%</span>
            </div>
            <Progress value={negativePercent} className="bg-red-100 [&>div]:bg-red-500" />
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      {report.actionableInsights && report.actionableInsights.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t('sentiment.insights', 'Insights')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {report.actionableInsights.map((insight, i) => (
                <li key={i} className="flex items-start gap-2 p-2 rounded bg-muted/50">
                  {insight}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Comments Tabs */}
      <Card>
        <CardHeader>
          <CardTitle>{t('sentiment.comments', 'Commentaires')}</CardTitle>
          <CardDescription>
            {t('sentiment.commentsDesc', 'Analyse détaillée des commentaires')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="priority">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="priority">
                <AlertCircle className="h-4 w-4 mr-1" />
                {t('sentiment.priority', 'Prioritaires')}
              </TabsTrigger>
              <TabsTrigger value="questions">
                <HelpCircle className="h-4 w-4 mr-1" />
                {t('sentiment.questions', 'Questions')}
              </TabsTrigger>
              <TabsTrigger value="all">
                {t('sentiment.all', 'Tous')}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="priority" className="mt-4">
              <ScrollArea className="h-[300px]">
                <div className="space-y-3">
                  {comments
                    .filter(c => c.priority === 'urgent' || c.priority === 'high')
                    .map((comment) => (
                      <CommentCard key={comment.id} comment={comment} />
                    ))}
                  {comments.filter(c => c.priority === 'urgent' || c.priority === 'high').length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      {t('sentiment.noPriority', 'Aucun commentaire prioritaire')}
                    </p>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="questions" className="mt-4">
              <ScrollArea className="h-[300px]">
                <div className="space-y-3">
                  {comments
                    .filter(c => c.isQuestion)
                    .map((comment) => (
                      <CommentCard key={comment.id} comment={comment} />
                    ))}
                  {comments.filter(c => c.isQuestion).length === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                      {t('sentiment.noQuestions', 'Aucune question détectée')}
                    </p>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="all" className="mt-4">
              <ScrollArea className="h-[300px]">
                <div className="space-y-3">
                  {comments.map((comment) => (
                    <CommentCard key={comment.id} comment={comment} />
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Keywords */}
      {(report.topPositiveKeywords.length > 0 || report.topNegativeKeywords.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-green-500 flex items-center gap-2">
                <ThumbsUp className="h-5 w-5" />
                {t('sentiment.positiveKeywords', 'Mots positifs')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {report.topPositiveKeywords.map((word, i) => (
                  <Badge key={i} variant="outline" className="bg-green-50 border-green-200">
                    {word}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-red-500 flex items-center gap-2">
                <ThumbsDown className="h-5 w-5" />
                {t('sentiment.negativeKeywords', 'Mots négatifs')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {report.topNegativeKeywords.map((word, i) => (
                  <Badge key={i} variant="outline" className="bg-red-50 border-red-200">
                    {word}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

// Sous-composant pour afficher un commentaire
function CommentCard({ comment }: { comment: CommentAnalysis }) {
  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'border-l-green-500';
      case 'negative': return 'border-l-red-500';
      case 'mixed': return 'border-l-yellow-500';
      default: return 'border-l-gray-300';
    }
  };

  return (
    <div className={`p-3 border rounded-lg border-l-4 ${getSentimentColor(comment.sentiment.sentiment)}`}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm flex-1">{comment.text}</p>
        <Badge
          variant={
            comment.priority === 'urgent' ? 'destructive' :
              comment.priority === 'high' ? 'default' : 'secondary'
          }
          className="shrink-0"
        >
          {comment.priority}
        </Badge>
      </div>

      <div className="flex items-center gap-2 mt-2 text-xs text-muted-foreground">
        {comment.author && <span>@{comment.author}</span>}
        {comment.isQuestion && (
          <Badge variant="outline" className="text-xs">
            <HelpCircle className="h-3 w-3 mr-1" />
            Question
          </Badge>
        )}
        {comment.isSpam && (
          <Badge variant="destructive" className="text-xs">
            Spam
          </Badge>
        )}
        <span>Score: {(comment.sentiment.score * 100).toFixed(0)}</span>
      </div>

      {comment.suggestedResponse && (
        <div className="mt-2 p-2 bg-muted rounded text-sm">
          <strong>Réponse suggérée:</strong> {comment.suggestedResponse}
        </div>
      )}
    </div>
  );
}
