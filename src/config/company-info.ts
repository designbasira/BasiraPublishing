/**
 * Informations légales et de contact de l'entreprise BasiraPublishing
 * Utilisé pour les pages légales (Politique de Confidentialité, CGU, etc.)
 */

export const COMPANY_INFO = {
  // Informations générales
  name: "BasiraPublishing",
  legalName: "Baraka Digital Web",
  businessNumber: "1000000006838488",
  owner: "Saidou Soule",

  // Adresse
  address: {
    street: "JERUK RT. 03 RW. 11 TEPUS",
    city: "TEPUS, GUNUNGKIDUL",
    region: "YOGYAKARTA",
    country: "INDONESIA",
    postalCode: "55881",
    full: "JERUK RT. 03 RW. 11 TEPUS, TEPUS, GUNUNGKIDUL, YOGYAKARTA, INDONESIA 55881"
  },

  // Contact
  contact: {
    email: "contact@basirapublishing.com",
    phone: "+33757750439",
    supportEmail: "contact@basirapublishing.com",
    dpoEmail: "contact@basirapublishing.com" // Data Protection Officer
  },

  // Responsable légal
  legalRepresentative: {
    name: "Saidou Soule",
    title: "Web Developer",
    email: "contact@basirapublishing.com"
  },

  // URLs
  urls: {
    website: "https://basirapublishing.com",
    privacyPolicy: "https://basirapublishing.com/privacy-policy",
    termsOfService: "https://basirapublishing.com/terms-of-service",
    dataDeletion: "https://basirapublishing.com/data-deletion",
    dataDeletionInstructions: "https://basirapublishing.com/data-deletion-instructions",
    support: "https://basirapublishing.com/support",
    about: "https://basirapublishing.com/about",
    legalNotice: "https://basirapublishing.com/legal-notice"
  },

  // Description du service
  description: {
    short: "Plateforme de gestion multicanale pour réseaux sociaux",
    full: "Basira Publishing est une plateforme de gestion multicanale qui centralise la connexion, la planification et l'analyse des comptes sociaux, pour transformer les KPIs en plans d'action réalistes. Elle automatise l'orchestration des publications en respectant les exigences propres à chaque réseau, tout en garantissant la cohérence de marque entre campagnes mondiales et activations locales. Grâce à son hub sécurisé Vercel/Supabase, elle devient la tour de contrôle digitale des équipes marketing et communication.",
    targetAudience: "Créateurs de contenu, équipes marketing et communication"
  },

  // Réseaux sociaux intégrés (12 plateformes)
  socialPlatforms: [
    { name: "Instagram", category: "Meta" },
    { name: "Facebook", category: "Meta" },
    { name: "TikTok", category: "ByteDance" },
    { name: "YouTube", category: "Google" },
    { name: "Twitter (X)", category: "X Corp" },
    { name: "LinkedIn", category: "Microsoft" },
    { name: "Pinterest", category: "Pinterest" },
    { name: "Snapchat", category: "Snap Inc." },
    { name: "WhatsApp", category: "Meta" },
    { name: "Threads", category: "Meta" },
    { name: "Reddit", category: "Reddit Inc." },
    { name: "Telegram", category: "Telegram" }
  ],

  // Données collectées
  dataCollected: {
    personalInfo: [
      "Email (quand disponible via OAuth)",
      "Nom et prénom (quand fournis)",
      "Photo de profil (quand disponible)"
    ],
    socialData: [
      "Statistiques de publications (impressions, vues, engagements, CTR)",
      "Compteurs d'abonnés/followers (agrégés, non nominatifs)",
      "Identifiants de contenus publiés",
      "Métadonnées de publications"
    ],
    contentData: [
      "Contenus créés via Basira (brouillons, médias, métadonnées)",
      "Paramètres de projets et campagnes",
      "Tags et regroupements d'équipes"
    ],
    technicalData: [
      "Tokens d'accès OAuth (chiffrés avec pgcrypto)",
      "Historique d'actions (logs chiffrés)",
      "Préférences d'affichage (thème, langue)"
    ]
  },

  // Utilisation des données
  dataUsage: [
    "Publication de contenu pour l'utilisateur",
    "Analyse de statistiques et métriques",
    "Gestion de calendrier de publications",
    "Recherche de mots-clés et hashtags",
    "Gestion de projets et comptes par équipe",
    "Personnalisation de l'interface utilisateur"
  ],

  // Pays d'opération
  operatingCountries: {
    primary: "France",
    targeted: [
      "France", "Belgique", "Suisse", "Canada",
      "Maroc", "Côte d'Ivoire", "Sénégal",
      "Espagne", "Mexique", "Italie",
      "Indonésie", "Japon", "Corée du Sud",
      "Brésil", "Chine", "Royaume-Uni",
      "États-Unis", "Australie"
    ]
  },

  // Langues supportées
  supportedLanguages: [
    { code: "fr", name: "Français" },
    { code: "en", name: "English" },
    { code: "es", name: "Español" },
    { code: "pt-BR", name: "Português (Brasil)" },
    { code: "it", name: "Italiano" },
    { code: "id", name: "Bahasa Indonesia" },
    { code: "ja", name: "日本語" },
    { code: "ko", name: "한국어" },
    { code: "zh", name: "中文" }
  ],

  // Conformité légale
  compliance: {
    gdpr: true,
    ccpa: false,
    encryption: "AES-256 via pgcrypto (Supabase)",
    hosting: {
      platform: "Vercel",
      database: "Supabase",
      location: "Cloud distribué (multi-régions)"
    }
  },

  // Dates importantes
  dates: {
    founded: "2024",
    lastUpdated: "2025-01-17"
  }
} as const;

// Types dérivés pour TypeScript
export type SocialPlatform = typeof COMPANY_INFO.socialPlatforms[number];
export type SupportedLanguage = typeof COMPANY_INFO.supportedLanguages[number];
