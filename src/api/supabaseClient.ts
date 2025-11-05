/**
 * Client Supabase configuré et sécurisé
 *
 * @description Point d'entrée unique pour toutes les interactions avec Supabase
 * @responsibility Gestion centralisée de la connexion à la base de données
 * @security Vérifie la présence des credentials avant d'initialiser
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';

/**
 * Vérifie si Supabase est configuré
 *
 * @returns {boolean} True si les credentials sont présents
 */
export function isSupabaseConfigured(): boolean {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

  return Boolean(url && key);
}

/**
 * Client Supabase singleton
 * @private
 */
let supabaseInstance: SupabaseClient | null = null;

/**
 * Récupère ou crée l'instance Supabase
 *
 * @returns {SupabaseClient} Instance du client Supabase
 * @throws {Error} Si Supabase n'est pas configuré
 *
 * @example
 * const client = getSupabaseClient();
 * const { data } = await client.from('users').select('*');
 */
export function getSupabaseClient(): SupabaseClient {
  if (!isSupabaseConfigured()) {
    logger.error('Supabase not configured', new Error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY'));
    throw new Error('Supabase n\'est pas configuré. Veuillez ajouter les variables d\'environnement.');
  }

  if (!supabaseInstance) {
    const url = import.meta.env.VITE_SUPABASE_URL!;
    const key = import.meta.env.VITE_SUPABASE_ANON_KEY!;

    supabaseInstance = createClient(url, key);
    logger.info('Supabase client initialized');
  }

  return supabaseInstance;
}

/**
 * Client Supabase exporté (pour compatibilité)
 * @deprecated Utilisez getSupabaseClient() pour une meilleure gestion d'erreurs
 */
export const supabase = isSupabaseConfigured()
  ? getSupabaseClient()
  : null as any;
