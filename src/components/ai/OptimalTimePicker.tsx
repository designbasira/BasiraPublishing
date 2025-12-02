/**
 * Composant de sélection d'horaire optimal
 *
 * Affiche les meilleurs moments pour publier et permet de planifier
 */

import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useOptimalTimes } from '../../hooks/useAI';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import {
  Loader2,
  Clock,
  Calendar,
  TrendingUp,
  Info,
  Check,
  Zap,
} from 'lucide-react';
import type { DayOfWeek, Platform, TimeSlot } from '../../services/ai/OptimalTimeService';

interface OptimalTimePickerProps {
  platform?: Platform;
  onTimeSelected?: (day: DayOfWeek, hour: number) => void;
  selectedTime?: { day: DayOfWeek; hour: number } | null;
  postsPerWeek?: number;
}

const DAY_LABELS: Record<DayOfWeek, string> = {
  monday: 'Lundi',
  tuesday: 'Mardi',
  wednesday: 'Mercredi',
  thursday: 'Jeudi',
  friday: 'Vendredi',
  saturday: 'Samedi',
  sunday: 'Dimanche',
};

const DAY_SHORT: Record<DayOfWeek, string> = {
  monday: 'Lun',
  tuesday: 'Mar',
  wednesday: 'Mer',
  thursday: 'Jeu',
  friday: 'Ven',
  saturday: 'Sam',
  sunday: 'Dim',
};

const DAYS_ORDER: DayOfWeek[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

export function OptimalTimePicker({
  platform = 'instagram',
  onTimeSelected,
  selectedTime,
  postsPerWeek = 5,
}: OptimalTimePickerProps) {
  const { t } = useTranslation();
  const {
    optimalTimes,
    isLoading,
    error,
    fetchOptimalTimes,
    predictEngagement,
    generateSchedule,
    getPeakHours,
  } = useOptimalTimes(platform);

  const [selectedPlatform, setSelectedPlatform] = React.useState<Platform>(platform);

  // Mettre à jour quand la plateforme change
  React.useEffect(() => {
    if (selectedPlatform !== platform) {
      fetchOptimalTimes();
    }
  }, [selectedPlatform, platform, fetchOptimalTimes]);

  // Générer le calendrier suggéré
  const suggestedSchedule = useMemo(() => {
    return generateSchedule(postsPerWeek);
  }, [generateSchedule, postsPerWeek]);

  // Heures de pointe
  const peakHours = useMemo(() => {
    return getPeakHours();
  }, [getPeakHours]);

  // Grille horaire par jour
  const timeGrid = useMemo(() => {
    if (!optimalTimes?.bestTimes) return {};

    const grid: Record<DayOfWeek, TimeSlot[]> = {
      monday: [], tuesday: [], wednesday: [], thursday: [],
      friday: [], saturday: [], sunday: [],
    };

    for (const slot of optimalTimes.bestTimes) {
      grid[slot.day].push(slot);
    }

    return grid;
  }, [optimalTimes]);

  const handleTimeClick = (day: DayOfWeek, hour: number) => {
    if (onTimeSelected) {
      onTimeSelected(day, hour);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    if (score >= 40) return 'bg-orange-500';
    return 'bg-gray-300';
  };

  const getEngagementBadge = (slot: TimeSlot) => {
    const prediction = predictEngagement(slot.day, slot.hour);
    return (
      <Badge
        variant={
          prediction.expectedEngagement === 'high' ? 'default' :
            prediction.expectedEngagement === 'medium' ? 'secondary' : 'outline'
        }
        className="text-xs"
      >
        {prediction.expectedEngagement === 'high' ? 'Excellent' :
          prediction.expectedEngagement === 'medium' ? 'Bon' : 'Faible'}
      </Badge>
    );
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">
              {t('optimalTime.loading', 'Analyse des meilleurs horaires...')}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Platform selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-primary" />
            {t('optimalTime.title', 'Meilleur moment pour poster')}
          </CardTitle>
          <CardDescription>
            {t('optimalTime.description', 'Recommandations basées sur l\'analyse de votre audience')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Select
              value={selectedPlatform}
              onValueChange={(v) => setSelectedPlatform(v as Platform)}
            >
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="instagram">Instagram</SelectItem>
                <SelectItem value="facebook">Facebook</SelectItem>
                <SelectItem value="twitter">Twitter/X</SelectItem>
                <SelectItem value="linkedin">LinkedIn</SelectItem>
                <SelectItem value="tiktok">TikTok</SelectItem>
                <SelectItem value="youtube">YouTube</SelectItem>
                <SelectItem value="pinterest">Pinterest</SelectItem>
              </SelectContent>
            </Select>

            {optimalTimes && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Info className="h-4 w-4" />
                Confiance: {(optimalTimes.confidence * 100).toFixed(0)}%
                <Badge variant="outline" className="ml-2">
                  {optimalTimes.dataSource === 'historical' ? 'Vos données' :
                    optimalTimes.dataSource === 'mixed' ? 'Mix' : 'Industrie'}
                </Badge>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card>
        <CardContent className="pt-6">
          <Tabs defaultValue="best">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="best">
                <TrendingUp className="h-4 w-4 mr-1" />
                {t('optimalTime.bestTimes', 'Meilleurs créneaux')}
              </TabsTrigger>
              <TabsTrigger value="calendar">
                <Calendar className="h-4 w-4 mr-1" />
                {t('optimalTime.calendar', 'Calendrier')}
              </TabsTrigger>
              <TabsTrigger value="schedule">
                <Zap className="h-4 w-4 mr-1" />
                {t('optimalTime.schedule', 'Suggestion')}
              </TabsTrigger>
            </TabsList>

            {/* Best times list */}
            <TabsContent value="best" className="mt-4">
              {optimalTimes?.bestTimes && optimalTimes.bestTimes.length > 0 ? (
                <div className="space-y-2">
                  {optimalTimes.bestTimes.slice(0, 7).map((slot, i) => (
                    <div
                      key={`${slot.day}-${slot.hour}`}
                      className={`
                        flex items-center justify-between p-3 rounded-lg border cursor-pointer
                        transition-colors hover:bg-muted/50
                        ${selectedTime?.day === slot.day && selectedTime?.hour === slot.hour
                          ? 'border-primary bg-primary/5'
                          : ''}
                      `}
                      onClick={() => handleTimeClick(slot.day, slot.hour)}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-8 rounded ${getScoreColor(slot.score)}`} />
                        <div>
                          <p className="font-medium">
                            {DAY_LABELS[slot.day]} à {slot.hour}h00
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {slot.reason}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getEngagementBadge(slot)}
                        <span className="text-sm font-medium">{slot.score}%</span>
                        {selectedTime?.day === slot.day && selectedTime?.hour === slot.hour && (
                          <Check className="h-4 w-4 text-primary" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-muted-foreground py-8">
                  {t('optimalTime.noData', 'Aucune donnée disponible')}
                </p>
              )}
            </TabsContent>

            {/* Calendar heatmap */}
            <TabsContent value="calendar" className="mt-4">
              <div className="space-y-4">
                {/* Hours header */}
                <div className="grid grid-cols-[80px_repeat(24,1fr)] gap-1 text-xs text-muted-foreground">
                  <div></div>
                  {Array.from({ length: 24 }, (_, i) => (
                    <div key={i} className="text-center">
                      {i % 3 === 0 ? `${i}h` : ''}
                    </div>
                  ))}
                </div>

                {/* Days rows */}
                {DAYS_ORDER.map((day) => {
                  const daySlots = timeGrid[day] || [];
                  const slotsByHour: Record<number, TimeSlot> = {};
                  daySlots.forEach(s => slotsByHour[s.hour] = s);

                  return (
                    <div key={day} className="grid grid-cols-[80px_repeat(24,1fr)] gap-1">
                      <div className="text-sm font-medium py-1">
                        {DAY_SHORT[day]}
                      </div>
                      {Array.from({ length: 24 }, (_, hour) => {
                        const slot = slotsByHour[hour];
                        const isSelected = selectedTime?.day === day && selectedTime?.hour === hour;

                        return (
                          <div
                            key={hour}
                            className={`
                              h-8 rounded cursor-pointer transition-all
                              ${slot ? getScoreColor(slot.score) : 'bg-gray-100 dark:bg-gray-800'}
                              ${isSelected ? 'ring-2 ring-primary' : ''}
                              hover:opacity-80
                            `}
                            style={{
                              opacity: slot ? 0.3 + (slot.score / 100) * 0.7 : 0.2,
                            }}
                            onClick={() => handleTimeClick(day, hour)}
                            title={slot
                              ? `${DAY_LABELS[day]} ${hour}h - Score: ${slot.score}%`
                              : `${DAY_LABELS[day]} ${hour}h`
                            }
                          />
                        );
                      })}
                    </div>
                  );
                })}

                {/* Legend */}
                <div className="flex items-center justify-center gap-4 pt-4 text-sm">
                  <span className="text-muted-foreground">Faible</span>
                  <div className="flex gap-1">
                    <div className="w-6 h-4 rounded bg-gray-300 opacity-30" />
                    <div className="w-6 h-4 rounded bg-orange-500 opacity-50" />
                    <div className="w-6 h-4 rounded bg-yellow-500 opacity-70" />
                    <div className="w-6 h-4 rounded bg-green-500 opacity-90" />
                  </div>
                  <span className="text-muted-foreground">Élevé</span>
                </div>
              </div>
            </TabsContent>

            {/* Suggested schedule */}
            <TabsContent value="schedule" className="mt-4">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  {t('optimalTime.scheduleDesc', 'Planning suggéré pour {count} publications par semaine', {
                    count: postsPerWeek,
                  })}
                </p>

                <div className="grid gap-2">
                  {suggestedSchedule.map((slot, i) => (
                    <div
                      key={i}
                      className={`
                        flex items-center justify-between p-3 rounded-lg border cursor-pointer
                        hover:bg-muted/50 transition-colors
                        ${selectedTime?.day === slot.day && selectedTime?.hour === slot.hour
                          ? 'border-primary bg-primary/5'
                          : ''}
                      `}
                      onClick={() => handleTimeClick(slot.day, slot.hour)}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">
                          {i + 1}
                        </div>
                        <span className="font-medium">{slot.label}</span>
                      </div>
                      {selectedTime?.day === slot.day && selectedTime?.hour === slot.hour && (
                        <Check className="h-5 w-5 text-primary" />
                      )}
                    </div>
                  ))}
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    if (suggestedSchedule.length > 0) {
                      const first = suggestedSchedule[0];
                      handleTimeClick(first.day, first.hour);
                    }
                  }}
                >
                  {t('optimalTime.useSchedule', 'Utiliser ce planning')}
                </Button>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Recommendations */}
      {optimalTimes?.recommendations && optimalTimes.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {t('optimalTime.recommendations', 'Recommandations')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {optimalTimes.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 p-2 rounded bg-muted/50">
                  {rec}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* Peak hours */}
      {peakHours.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              {t('optimalTime.peakHours', 'Heures de pointe')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {peakHours.slice(0, 8).map((peak) => (
                <Badge
                  key={peak.hour}
                  variant="secondary"
                  className="px-3 py-1"
                >
                  {peak.hour}h00
                  <span className="ml-1 opacity-60">({peak.activity.toFixed(0)}%)</span>
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
