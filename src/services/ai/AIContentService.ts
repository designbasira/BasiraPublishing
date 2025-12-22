/**
 * Service de génération de contenu par IA
 *
 * AI-001: Intégration OpenAI/Claude pour la génération de contenu
 */

// Types pour la configuration AI
export type AIProvider = 'openai' | 'claude' | 'mock';

export interface AIConfig {
  provider: AIProvider;
  apiKey?: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

// Types pour la génération de contenu
export interface ContentGenerationRequest {
  prompt: string;
  platform?: 'instagram' | 'facebook' | 'twitter' | 'linkedin' | 'tiktok' | 'youtube';
  tone?: 'professional' | 'casual' | 'humorous' | 'inspiring' | 'educational';
  language?: string;
  maxLength?: number;
  includeHashtags?: boolean;
  includeEmojis?: boolean;
  targetAudience?: string;
}

export interface ContentGenerationResponse {
  content: string;
  hashtags?: string[];
  suggestedImages?: string[];
  characterCount: number;
  estimatedEngagement?: 'low' | 'medium' | 'high';
  alternativeVersions?: string[];
}

export interface ContentRewriteRequest {
  originalContent: string;
  instruction: string;
  platform?: string;
}

export interface ContentImprovementSuggestion {
  type: 'grammar' | 'engagement' | 'clarity' | 'seo' | 'accessibility';
  original: string;
  suggestion: string;
  reason: string;
  priority: 'low' | 'medium' | 'high';
}

// Templates de prompts par plateforme
const PLATFORM_PROMPTS: Record<string, string> = {
  instagram: `Tu es un expert en création de contenu Instagram.
Génère un post engageant avec des emojis appropriés.
Limite: 2200 caractères, mais les premiers 125 caractères sont les plus importants.
Style: visuel, émotionnel, appel à l'action.`,

  facebook: `Tu es un expert en création de contenu Facebook.
Génère un post qui encourage les interactions et le partage.
Limite: 63,206 caractères, mais 40-80 caractères performent le mieux.
Style: conversationnel, inclusif, questionne l'audience.`,

  twitter: `Tu es un expert en création de contenu Twitter/X.
Génère un tweet percutant et concis.
Limite: 280 caractères.
Style: direct, accrocheur, hashtags pertinents.`,

  linkedin: `Tu es un expert en création de contenu LinkedIn.
Génère un post professionnel qui apporte de la valeur.
Limite: 3000 caractères, 150-300 caractères pour l'accroche.
Style: professionnel, informatif, storytelling business.`,

  tiktok: `Tu es un expert en création de contenu TikTok.
Génère une description accrocheuse pour une vidéo.
Limite: 2200 caractères.
Style: jeune, trendy, utilise les tendances actuelles.`,

  youtube: `Tu es un expert en création de contenu YouTube.
Génère un titre et une description optimisés pour le SEO.
Style: informatif, mots-clés ciblés, appel à l'action pour s'abonner.`,
};

const TONE_MODIFIERS: Record<string, string> = {
  professional: 'Adopte un ton professionnel et expert.',
  casual: 'Adopte un ton décontracté et amical.',
  humorous: 'Ajoute une touche d\'humour et de légèreté.',
  inspiring: 'Sois inspirant et motivant.',
  educational: 'Sois pédagogique et informatif.',
};

class AIContentServiceClass {
  private config: AIConfig;

  constructor() {
    // Initialiser la configuration depuis les variables d'environnement
    const provider = (import.meta.env.VITE_AI_PROVIDER as AIProvider) || 'mock';
    const apiKey =
      provider === 'openai'
        ? import.meta.env.VITE_OPENAI_API_KEY
        : provider === 'claude'
        ? import.meta.env.VITE_ANTHROPIC_API_KEY
        : undefined;
    const model =
      provider === 'openai'
        ? import.meta.env.VITE_OPENAI_MODEL || 'gpt-4-turbo-preview'
        : provider === 'claude'
        ? import.meta.env.VITE_ANTHROPIC_MODEL || 'claude-3-sonnet-20240229'
        : undefined;
    const maxTokens =
      provider === 'openai'
        ? parseInt(import.meta.env.VITE_OPENAI_MAX_TOKENS || '1000')
        : provider === 'claude'
        ? parseInt(import.meta.env.VITE_ANTHROPIC_MAX_TOKENS || '1000')
        : 1000;

    this.config = {
      provider,
      apiKey,
      model,
      maxTokens,
      temperature: 0.7,
    };
  }

  /**
   * Configure le service AI
   */
  configure(config: Partial<AIConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Génère du contenu basé sur un prompt
   */
  async generateContent(request: ContentGenerationRequest): Promise<ContentGenerationResponse> {
    const systemPrompt = this.buildSystemPrompt(request);
    const userPrompt = this.buildUserPrompt(request);

    try {
      const content = await this.callAI(systemPrompt, userPrompt);

      return this.parseResponse(content, request);
    } catch (error) {
      console.error('Erreur génération contenu:', error);
      throw new Error('Impossible de générer le contenu');
    }
  }

  /**
   * Réécrit du contenu existant
   */
  async rewriteContent(request: ContentRewriteRequest): Promise<ContentGenerationResponse> {
    const systemPrompt = `Tu es un expert en réécriture de contenu pour les réseaux sociaux.
Réécris le contenu suivant selon les instructions données.
Garde le message principal mais améliore la formulation.`;

    const userPrompt = `Contenu original:
"${request.originalContent}"

Instructions: ${request.instruction}
${request.platform ? `Plateforme cible: ${request.platform}` : ''}`;

    const content = await this.callAI(systemPrompt, userPrompt);

    return this.parseResponse(content, { prompt: request.instruction });
  }

  /**
   * Génère des variantes d'un contenu
   */
  async generateVariants(
    originalContent: string,
    count: number = 3,
    platform?: string
  ): Promise<string[]> {
    const systemPrompt = `Tu es un expert en création de contenu.
Génère ${count} variantes différentes du contenu donné.
Chaque variante doit avoir un angle ou un style différent.
Réponds avec chaque variante séparée par "---".`;

    const userPrompt = `Contenu original:
"${originalContent}"
${platform ? `Plateforme: ${platform}` : ''}

Génère ${count} variantes uniques.`;

    const response = await this.callAI(systemPrompt, userPrompt);

    return response.split('---').map(v => v.trim()).filter(v => v.length > 0);
  }

  /**
   * Améliore un contenu existant
   */
  async improveContent(content: string): Promise<ContentImprovementSuggestion[]> {
    const systemPrompt = `Tu es un expert en optimisation de contenu pour les réseaux sociaux.
Analyse le contenu et suggère des améliorations.
Réponds en JSON avec un tableau de suggestions.
Format: [{"type": "grammar|engagement|clarity|seo|accessibility", "original": "texte", "suggestion": "amélioration", "reason": "explication", "priority": "low|medium|high"}]`;

    const userPrompt = `Analyse et améliore ce contenu:
"${content}"`;

    try {
      const response = await this.callAI(systemPrompt, userPrompt);
      return JSON.parse(response);
    } catch {
      // Retourne des suggestions mock en cas d'erreur
      return this.getMockSuggestions(content);
    }
  }

  /**
   * Génère un résumé de contenu long
   */
  async summarize(content: string, maxLength: number = 280): Promise<string> {
    const systemPrompt = `Tu es un expert en résumé de contenu.
Crée un résumé concis qui capture l'essence du message.
Maximum ${maxLength} caractères.`;

    const userPrompt = `Résume ce contenu en moins de ${maxLength} caractères:
"${content}"`;

    return await this.callAI(systemPrompt, userPrompt);
  }

  /**
   * Traduit du contenu
   */
  async translate(content: string, targetLanguage: string): Promise<string> {
    const systemPrompt = `Tu es un traducteur expert en contenu marketing.
Traduis en ${targetLanguage} en adaptant les expressions culturellement.
Conserve le ton et l'intention du message original.`;

    const userPrompt = `Traduis en ${targetLanguage}:
"${content}"`;

    return await this.callAI(systemPrompt, userPrompt);
  }

  /**
   * Génère des idées de contenu
   */
  async generateIdeas(
    topic: string,
    platform: string,
    count: number = 5
  ): Promise<{ title: string; description: string; angle: string }[]> {
    const systemPrompt = `Tu es un expert en stratégie de contenu.
Génère ${count} idées de posts originales et engageantes.
Réponds en JSON avec un tableau.
Format: [{"title": "titre court", "description": "description détaillée", "angle": "angle unique"}]`;

    const userPrompt = `Génère ${count} idées de contenu sur "${topic}" pour ${platform}.`;

    try {
      const response = await this.callAI(systemPrompt, userPrompt);
      return JSON.parse(response);
    } catch {
      return this.getMockIdeas(topic, count);
    }
  }

  /**
   * Adapte un contenu pour une plateforme spécifique
   */
  async adaptForPlatform(
    content: string,
    targetPlatform: string
  ): Promise<ContentGenerationResponse> {
    const platformPrompt = PLATFORM_PROMPTS[targetPlatform] || '';

    const systemPrompt = `${platformPrompt}
Adapte le contenu donné pour cette plateforme spécifiquement.`;

    const userPrompt = `Adapte ce contenu pour ${targetPlatform}:
"${content}"`;

    const response = await this.callAI(systemPrompt, userPrompt);

    return this.parseResponse(response, { prompt: content, platform: targetPlatform as any });
  }

  // === Méthodes privées ===

  private buildSystemPrompt(request: ContentGenerationRequest): string {
    let prompt = '';

    // Ajouter le contexte de plateforme
    if (request.platform && PLATFORM_PROMPTS[request.platform]) {
      prompt += PLATFORM_PROMPTS[request.platform] + '\n\n';
    }

    // Ajouter le modificateur de ton
    if (request.tone && TONE_MODIFIERS[request.tone]) {
      prompt += TONE_MODIFIERS[request.tone] + '\n';
    }

    // Options supplémentaires
    if (request.includeHashtags) {
      prompt += 'Inclus des hashtags pertinents à la fin.\n';
    }

    if (request.includeEmojis) {
      prompt += 'Utilise des emojis appropriés.\n';
    }

    if (request.targetAudience) {
      prompt += `Public cible: ${request.targetAudience}\n`;
    }

    if (request.language) {
      prompt += `Rédige en ${request.language}.\n`;
    }

    if (request.maxLength) {
      prompt += `Maximum ${request.maxLength} caractères.\n`;
    }

    return prompt || 'Tu es un expert en création de contenu pour les réseaux sociaux.';
  }

  private buildUserPrompt(request: ContentGenerationRequest): string {
    return `Génère un post basé sur cette idée: "${request.prompt}"`;
  }

  private async callAI(systemPrompt: string, userPrompt: string): Promise<string> {
    if (this.config.provider === 'mock') {
      return this.mockAIResponse(systemPrompt, userPrompt);
    }

    if (this.config.provider === 'openai') {
      return await this.callOpenAI(systemPrompt, userPrompt);
    }

    if (this.config.provider === 'claude') {
      return await this.callClaude(systemPrompt, userPrompt);
    }

    throw new Error(`Provider non supporté: ${this.config.provider}`);
  }

  private async callOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
    if (!this.config.apiKey) {
      throw new Error('Clé API OpenAI non configurée');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model || 'gpt-4',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        max_tokens: this.config.maxTokens,
        temperature: this.config.temperature,
      }),
    });

    if (!response.ok) {
      throw new Error(`Erreur OpenAI: ${response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  }

  private async callClaude(systemPrompt: string, userPrompt: string): Promise<string> {
    if (!this.config.apiKey) {
      throw new Error('Clé API Claude non configurée');
    }

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': this.config.apiKey,
        'anthropic-version': '2024-01-01',
      },
      body: JSON.stringify({
        model: this.config.model || 'claude-3-sonnet-20240229',
        max_tokens: this.config.maxTokens,
        system: systemPrompt,
        messages: [
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Erreur Claude: ${response.statusText}`);
    }

    const data = await response.json();
    return data.content[0].text;
  }

  private mockAIResponse(_systemPrompt: string, userPrompt: string): string {
    // Simulation de réponse AI pour le développement
    const baseResponses = [
      `Voici un contenu engageant basé sur votre idée!

${userPrompt.includes('"') ? userPrompt.split('"')[1] : 'Votre message ici'} - transformé en post captivant pour votre audience.

Partagez votre expérience en commentaires!

#ContentCreation #SocialMedia #Engagement`,

      `Prêt à captiver votre audience?

Découvrez comment ${userPrompt.includes('"') ? userPrompt.split('"')[1] : 'cette idée'} peut transformer votre stratégie de contenu.

Likez si vous êtes d'accord!

#Marketing #DigitalStrategy`,
    ];

    return baseResponses[Math.floor(Math.random() * baseResponses.length)];
  }

  private parseResponse(
    content: string,
    request: Partial<ContentGenerationRequest>
  ): ContentGenerationResponse {
    // Extraire les hashtags du contenu
    const hashtagRegex = /#\w+/g;
    const hashtags = content.match(hashtagRegex) || [];

    // Estimer l'engagement
    const hasEmojis = /[\u{1F300}-\u{1F9FF}]/u.test(content);
    const hasQuestion = content.includes('?');
    const hasCTA = /(cliquez|découvrez|partagez|commentez|likez)/i.test(content);

    let engagement: 'low' | 'medium' | 'high' = 'low';
    if ((hasEmojis && hasQuestion) || hasCTA) engagement = 'high';
    else if (hasEmojis || hasQuestion) engagement = 'medium';

    return {
      content,
      hashtags: hashtags.map(h => h.substring(1)),
      characterCount: content.length,
      estimatedEngagement: engagement,
    };
  }

  private getMockSuggestions(content: string): ContentImprovementSuggestion[] {
    const suggestions: ContentImprovementSuggestion[] = [];

    if (!content.includes('?')) {
      suggestions.push({
        type: 'engagement',
        original: content.substring(0, 50),
        suggestion: 'Ajoutez une question pour engager votre audience',
        reason: 'Les posts avec des questions génèrent plus de commentaires',
        priority: 'medium',
      });
    }

    if (!/[\u{1F300}-\u{1F9FF}]/u.test(content)) {
      suggestions.push({
        type: 'engagement',
        original: content.substring(0, 50),
        suggestion: 'Ajoutez des emojis pour attirer l\'attention',
        reason: 'Les emojis augmentent le taux d\'engagement de 25%',
        priority: 'low',
      });
    }

    if (!/#\w+/.test(content)) {
      suggestions.push({
        type: 'seo',
        original: content,
        suggestion: 'Ajoutez 3-5 hashtags pertinents',
        reason: 'Les hashtags améliorent la découvrabilité',
        priority: 'high',
      });
    }

    return suggestions;
  }

  private getMockIdeas(topic: string, count: number): { title: string; description: string; angle: string }[] {
    const ideas = [];
    const angles = ['éducatif', 'inspirant', 'divertissant', 'promotionnel', 'témoignage'];

    for (let i = 0; i < count; i++) {
      ideas.push({
        title: `${topic} - Idée ${i + 1}`,
        description: `Un post engageant sur ${topic} avec un angle ${angles[i % angles.length]}`,
        angle: angles[i % angles.length],
      });
    }

    return ideas;
  }
}

export const AIContentService = new AIContentServiceClass();
