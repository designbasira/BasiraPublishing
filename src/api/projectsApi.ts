/**
 * API pour gérer les projets thématiques
 *
 * @description Toutes les opérations CRUD sur les projets et leurs associations
 * @responsibility Séparation de la logique API et UI
 * @security Validation des données + gestion d'erreurs robuste
 */

import { getSupabaseClient, isSupabaseConfigured } from './supabaseClient';
import {
  Project,
  ProjectWithStats,
  ProjectWithAccounts,
  CreateProjectInput,
  UpdateProjectInput,
  ProjectFilter,
} from '../types/project';
import { SocialAccount } from '../types/social';
import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('ProjectsAPI');

/**
 * Résultat d'une opération API
 */
export interface ApiResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Upload une image vers Supabase Storage
 *
 * @param file - Fichier image à uploader
 * @param projectId - ID du projet (optionnel, pour nommage)
 * @returns URL publique de l'image uploadée
 */
export async function uploadProjectImage(file: File, projectId?: string): Promise<ApiResult<string>> {
  try {
    if (!isSupabaseConfigured()) {
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();

    // Générer un nom de fichier unique
    const fileExt = file.name.split('.').pop();
    const fileName = `${projectId || Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `project-covers/${fileName}`;

    // Upload le fichier
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('projects')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false,
      });

    if (uploadError) {
      log.error('Failed to upload image', uploadError);
      return {
        success: false,
        error: 'Impossible d\'uploader l\'image',
      };
    }

    // Obtenir l'URL publique
    const { data: { publicUrl } } = supabase.storage
      .from('projects')
      .getPublicUrl(filePath);

    log.info('Image uploaded successfully', { filePath, publicUrl });

    return {
      success: true,
      data: publicUrl,
    };
  } catch (error) {
    log.error('Unexpected error uploading image', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Récupère tous les projets de l'utilisateur
 *
 * @param filter - Filtres optionnels
 * @returns Liste des projets avec statistiques
 */
export async function getAllProjects(
  filter?: ProjectFilter
): Promise<ApiResult<ProjectWithStats[]>> {
  try {
    log.info('Fetching all projects', { filter });

    if (!isSupabaseConfigured()) {
      log.warn('Supabase not configured, returning empty array');
      return { success: true, data: [] };
    }

    const supabase = getSupabaseClient();

    // IMPORTANT: Récupérer l'utilisateur connecté pour filtrer ses projets uniquement
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      log.error('User not authenticated', userError);
      return {
        success: false,
        error: 'Utilisateur non authentifié',
      };
    }

    let query = supabase
      .from('projects_with_stats')
      .select('*')
      .eq('user_id', user.id); // FILTRER PAR USER_ID

    // Appliquer les filtres
    if (filter?.search) {
      query = query.ilike('name', `%${filter.search}%`);
    }

    // Tri
    const sortBy = filter?.sort_by || 'created_at';
    const order = filter?.order || 'desc';
    query = query.order(sortBy, { ascending: order === 'asc' });

    // Limite
    if (filter?.limit) {
      query = query.limit(filter.limit);
    }

    const { data, error } = await query;

    if (error) {
      log.error('Failed to fetch projects', error);
      return {
        success: false,
        error: 'Impossible de récupérer les projets',
      };
    }

    log.info('Projects fetched', { count: data?.length || 0 });

    return {
      success: true,
      data: (data as ProjectWithStats[]) || [],
    };
  } catch (error) {
    log.error('Unexpected error fetching projects', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Récupère un projet par son ID avec ses comptes
 *
 * @param projectId - ID du projet
 * @returns Projet avec la liste de ses comptes
 */
export async function getProjectWithAccounts(
  projectId: string
): Promise<ApiResult<ProjectWithAccounts>> {
  try {
    log.info('Fetching project with accounts', { projectId });

    if (!isSupabaseConfigured()) {
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();

    // IMPORTANT: Récupérer l'utilisateur connecté pour vérifier qu'il est propriétaire
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      log.error('User not authenticated', userError);
      return {
        success: false,
        error: 'Utilisateur non authentifié',
      };
    }

    // Récupérer le projet EN VÉRIFIANT LE USER_ID
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .eq('user_id', user.id) // VÉRIFIER QUE L'UTILISATEUR EST PROPRIÉTAIRE
      .single();

    if (projectError) {
      log.error('Failed to fetch project', projectError);
      return {
        success: false,
        error: 'Projet non trouvé',
      };
    }

    // Récupérer les comptes via la fonction helper
    const { data: accounts, error: accountsError } = await supabase.rpc(
      'get_project_accounts',
      { p_project_id: projectId }
    );

    if (accountsError) {
      log.error('Failed to fetch project accounts', accountsError);
      return {
        success: false,
        error: 'Impossible de récupérer les comptes du projet',
      };
    }

    const projectWithAccounts: ProjectWithAccounts = {
      ...(project as Project),
      accounts: (accounts as SocialAccount[]) || [],
    };

    log.info('Project with accounts fetched', {
      projectId,
      accountsCount: accounts?.length || 0,
    });

    return {
      success: true,
      data: projectWithAccounts,
    };
  } catch (error) {
    log.error('Unexpected error fetching project', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Crée un nouveau projet
 *
 * @param input - Données du projet à créer
 * @returns Projet créé
 */
export async function createProject(
  input: CreateProjectInput
): Promise<ApiResult<Project>> {
  try {
    log.info('Creating new project', { name: input.name });

    // Validation
    if (!input.name || input.name.trim().length < 2) {
      return {
        success: false,
        error: 'Le nom du projet doit contenir au moins 2 caractères',
      };
    }

    if (input.name.length > 100) {
      return {
        success: false,
        error: 'Le nom du projet ne peut pas dépasser 100 caractères',
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();

    // Récupérer l'utilisateur connecté via la session
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    if (sessionError || !session?.user) {
      log.error('Failed to get current user session', sessionError);
      return {
        success: false,
        error: 'Vous devez être connecté pour créer un projet',
      };
    }

    const user = session.user;

    // Créer le projet
    const { data: project, error: projectError } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        name: input.name.trim(),
        description: input.description?.trim() || null,
        color: input.color || '#D4AF37',
        cover_image: input.cover_image || null,
      })
      .select()
      .single();

    if (projectError) {
      log.error('Failed to create project', projectError);

      // Gestion des erreurs spécifiques
      if (projectError.code === '23505') {
        // Violation de contrainte unique
        return {
          success: false,
          error: 'Un projet avec ce nom existe déjà',
        };
      }

      return {
        success: false,
        error: 'Impossible de créer le projet',
      };
    }

    // Si des comptes sont fournis, les ajouter au projet
    if (input.account_ids && input.account_ids.length > 0) {
      const accountsToAdd = input.account_ids.map((accountId) => ({
        project_id: project.id,
        social_connection_id: accountId,
      }));

      const { error: accountsError } = await supabase
        .from('project_social_accounts')
        .insert(accountsToAdd);

      if (accountsError) {
        log.warn('Failed to add some accounts to project', accountsError);
        // On continue quand même, le projet est créé
      }
    }

    log.info('Project created successfully', { projectId: project.id });

    return {
      success: true,
      data: project as Project,
    };
  } catch (error) {
    log.error('Unexpected error creating project', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Met à jour un projet
 *
 * @param projectId - ID du projet
 * @param input - Données à mettre à jour
 * @returns Projet mis à jour
 */
export async function updateProject(
  projectId: string,
  input: UpdateProjectInput
): Promise<ApiResult<Project>> {
  try {
    log.info('Updating project', { projectId, input });

    // Validation
    if (input.name !== undefined && input.name.trim().length < 2) {
      return {
        success: false,
        error: 'Le nom du projet doit contenir au moins 2 caractères',
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();

    // IMPORTANT: Récupérer l'utilisateur connecté pour vérifier qu'il est propriétaire
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      log.error('User not authenticated', userError);
      return {
        success: false,
        error: 'Utilisateur non authentifié',
      };
    }

    // Préparer les données à mettre à jour
    const updates: any = {};
    if (input.name !== undefined) updates.name = input.name.trim();
    if (input.description !== undefined) updates.description = input.description.trim() || null;
    if (input.color !== undefined) updates.color = input.color;
    if (input.cover_image !== undefined) updates.cover_image = input.cover_image || null;

    const { data: project, error } = await supabase
      .from('projects')
      .update(updates)
      .eq('id', projectId)
      .eq('user_id', user.id) // VÉRIFIER QUE L'UTILISATEUR EST PROPRIÉTAIRE
      .select()
      .single();

    if (error) {
      log.error('Failed to update project', error);

      if (error.code === '23505') {
        return {
          success: false,
          error: 'Un projet avec ce nom existe déjà',
        };
      }

      return {
        success: false,
        error: 'Impossible de mettre à jour le projet',
      };
    }

    log.info('Project updated successfully', { projectId });

    return {
      success: true,
      data: project as Project,
    };
  } catch (error) {
    log.error('Unexpected error updating project', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Supprime un projet et tous ses comptes sociaux associés
 *
 * @param projectId - ID du projet à supprimer
 * @returns Succès de l'opération
 */
export async function deleteProject(projectId: string): Promise<ApiResult<boolean>> {
  try {
    log.info('Deleting project and associated accounts', { projectId });

    if (!isSupabaseConfigured()) {
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();

    // IMPORTANT: Récupérer l'utilisateur connecté pour vérifier qu'il est propriétaire
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      log.error('User not authenticated', userError);
      return {
        success: false,
        error: 'Utilisateur non authentifié',
      };
    }

    // Vérifier que le projet appartient à l'utilisateur avant de supprimer
    const { data: project, error: checkError } = await supabase
      .from('projects')
      .select('id')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single();

    if (checkError || !project) {
      log.error('Project not found or not owned by user', checkError);
      return {
        success: false,
        error: 'Projet non trouvé ou accès non autorisé',
      };
    }

    // Étape 1: Supprimer tous les comptes sociaux liés à ce projet
    // Avec l'architecture de comptes indépendants, chaque compte a un project_id
    const { error: accountsError } = await supabase
      .from('social_connections')
      .delete()
      .eq('project_id', projectId);

    if (accountsError) {
      log.error('Failed to delete project accounts', accountsError);
      // On continue quand même pour essayer de supprimer le projet
    } else {
      log.info('Project accounts deleted', { projectId });
    }

    // Étape 2: Supprimer le projet lui-même
    const { error } = await supabase
      .from('projects')
      .delete()
      .eq('id', projectId)
      .eq('user_id', user.id); // Double vérification

    if (error) {
      log.error('Failed to delete project', error);
      return {
        success: false,
        error: 'Impossible de supprimer le projet',
      };
    }

    log.info('Project deleted successfully', { projectId });

    return {
      success: true,
      data: true,
    };
  } catch (error) {
    log.error('Unexpected error deleting project', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Ajoute un compte social à un projet
 * NOUVEAU: Avec l'architecture de comptes indépendants, cette fonction n'est plus utilisée.
 * Les comptes sont créés directement avec un project_id via OAuth.
 * @deprecated Utiliser le flux OAuth avec projectId à la place
 */
export async function addAccountToProject(
  projectId: string,
  socialConnectionId: string
): Promise<ApiResult<boolean>> {
  log.warn('addAccountToProject is deprecated - accounts are now created directly with project_id via OAuth');
  return {
    success: false,
    error: 'Cette fonction est obsolète. Les comptes sont maintenant créés directement via OAuth.',
  };
}

/**
 * Retire un compte social d'un projet
 * NOUVEAU: Avec l'architecture de comptes indépendants, cette fonction supprime directement le compte.
 *
 * @param projectId - ID du projet
 * @param socialConnectionId - ID du compte social
 * @returns Succès de l'opération
 */
export async function removeAccountFromProject(
  projectId: string,
  socialConnectionId: string
): Promise<ApiResult<boolean>> {
  try {
    log.info('Removing account from project (deleting social_connection)', { projectId, socialConnectionId });

    if (!isSupabaseConfigured()) {
      return {
        success: false,
        error: 'Base de données non configurée',
      };
    }

    const supabase = getSupabaseClient();

    // NOUVEAU: Supprimer directement le compte (chaque projet a ses propres comptes indépendants)
    const { error } = await supabase
      .from('social_connections')
      .delete()
      .eq('id', socialConnectionId)
      .eq('project_id', projectId);

    if (error) {
      log.error('Failed to remove account from project', error);
      return {
        success: false,
        error: 'Impossible de retirer le compte du projet',
      };
    }

    log.info('Account removed from project successfully');

    return {
      success: true,
      data: true,
    };
  } catch (error) {
    log.error('Unexpected error removing account from project', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}

/**
 * Récupère tous les projets contenant un compte social spécifique
 * NOUVEAU: Avec l'architecture de comptes indépendants, un compte appartient à un seul projet.
 *
 * @param socialConnectionId - ID du compte social
 * @returns Liste des projets (toujours un seul avec la nouvelle architecture)
 */
export async function getProjectsForAccount(
  socialConnectionId: string
): Promise<ApiResult<Project[]>> {
  try {
    log.info('Fetching project for account', { socialConnectionId });

    if (!isSupabaseConfigured()) {
      return { success: true, data: [] };
    }

    const supabase = getSupabaseClient();

    // NOUVEAU: Récupérer le projet directement via project_id du compte
    const { data: connection, error: connectionError } = await supabase
      .from('social_connections')
      .select('project_id')
      .eq('id', socialConnectionId)
      .single();

    if (connectionError || !connection?.project_id) {
      log.warn('No project found for account', { socialConnectionId });
      return { success: true, data: [] };
    }

    const { data: project, error: projectError } = await supabase
      .from('projects')
      .select('*')
      .eq('id', connection.project_id)
      .single();

    if (projectError) {
      log.error('Failed to fetch project for account', projectError);
      return {
        success: false,
        error: 'Impossible de récupérer le projet',
      };
    }

    log.info('Project for account fetched', { projectId: project?.id });

    return {
      success: true,
      data: project ? [project as Project] : [],
    };
  } catch (error) {
    log.error('Unexpected error fetching project for account', error as Error);
    return {
      success: false,
      error: 'Une erreur inattendue est survenue',
    };
  }
}
