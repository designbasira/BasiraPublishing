/**
 * Types et interfaces pour le système de projets
 *
 * @description Gestion des projets thématiques multi-réseaux sociaux
 * @author BasiraPublishing Team
 */

import { SocialAccount } from './social';

/**
 * Projet thématique
 * Permet de regrouper plusieurs comptes sociaux par thème
 *
 * @example
 * {
 *   id: 'uuid-123',
 *   user_id: 'user-uuid',
 *   name: 'Parfums',
 *   description: 'Projet pour les publications liées aux parfums',
 *   color: '#D4AF37',
 *   created_at: '2025-11-10T12:00:00Z',
 *   updated_at: '2025-11-10T12:00:00Z'
 * }
 */
export interface Project {
  /** ID unique du projet */
  id: string;
  /** ID de l'utilisateur propriétaire */
  user_id: string;
  /** Nom du projet (ex: "Parfums", "Sport") */
  name: string;
  /** Description optionnelle */
  description?: string;
  /** Couleur du projet (hex) */
  color: string;
  /** URL de l'image de couverture */
  cover_image?: string;
  /** Date de création */
  created_at: string;
  /** Date de dernière modification */
  updated_at: string;
}

/**
 * Projet avec ses statistiques
 * Version enrichie avec le nombre de comptes associés
 */
export interface ProjectWithStats extends Project {
  /** Nombre de comptes sociaux dans ce projet */
  accounts_count: number;
}

/**
 * Projet avec ses comptes sociaux
 * Version complète avec la liste des comptes
 */
export interface ProjectWithAccounts extends Project {
  /** Liste des comptes sociaux associés */
  accounts: SocialAccount[];
}

/**
 * Liaison entre un projet et un compte social
 */
export interface ProjectSocialAccount {
  /** ID de la liaison */
  id: string;
  /** ID du projet */
  project_id: string;
  /** ID de la connexion sociale */
  social_connection_id: string;
  /** Date d'ajout du compte au projet */
  added_at: string;
}

/**
 * Données pour créer un nouveau projet
 */
export interface CreateProjectInput {
  /** Nom du projet */
  name: string;
  /** Description optionnelle */
  description?: string;
  /** Couleur (par défaut: gold) */
  color?: string;
  /** URL de l'image de couverture */
  cover_image?: string;
  /** IDs des comptes sociaux à ajouter initialement */
  account_ids?: string[];
}

/**
 * Données pour mettre à jour un projet
 */
export interface UpdateProjectInput {
  /** Nouveau nom */
  name?: string;
  /** Nouvelle description */
  description?: string;
  /** Nouvelle couleur */
  color?: string;
  /** Nouvelle URL de l'image de couverture */
  cover_image?: string;
}

/**
 * Filtre pour récupérer des projets
 */
export interface ProjectFilter {
  /** Filtrer par nom (recherche partielle) */
  search?: string;
  /** Trier par */
  sort_by?: 'name' | 'created_at' | 'updated_at' | 'accounts_count';
  /** Ordre de tri */
  order?: 'asc' | 'desc';
  /** Limiter le nombre de résultats */
  limit?: number;
}

/**
 * Couleurs prédéfinies pour les projets
 */
export const PROJECT_COLORS = [
  { name: 'Or', value: '#D4AF37' },
  { name: 'Rouge', value: '#EF4444' },
  { name: 'Bleu', value: '#3B82F6' },
  { name: 'Vert', value: '#10B981' },
  { name: 'Violet', value: '#8B5CF6' },
  { name: 'Rose', value: '#EC4899' },
  { name: 'Orange', value: '#F97316' },
  { name: 'Cyan', value: '#06B6D4' },
] as const;
