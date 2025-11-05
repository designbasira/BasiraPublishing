/**
 * Client Supabase - Point d'entrée legacy
 *
 * @deprecated Ce fichier est maintenu pour compatibilité
 * @recommendation Utiliser src/api/supabaseClient.ts pour nouveau code
 */

import { getSupabaseClient, isSupabaseConfigured, supabase as newSupabase } from '../api/supabaseClient';

/**
 * Client Supabase exporté
 * @deprecated Utiliser getSupabaseClient() de src/api/supabaseClient.ts
 */
export const supabase = newSupabase;

/**
 * Vérifie si Supabase est configuré
 * @deprecated Utiliser isSupabaseConfigured() de src/api/supabaseClient.ts
 */
export { isSupabaseConfigured };


