/**
 * WhatsApp API Service
 *
 * Gère les contacts et listes de diffusion WhatsApp
 */

import { supabase } from '../lib/supabase';
import { createModuleLogger } from '../utils/logger';

const log = createModuleLogger('WhatsAppAPI');

// ========================================
// Types
// ========================================

export interface WhatsAppContact {
  id: string;
  user_id: string;
  project_id: string | null;
  phone_number: string;
  name: string;
  opt_in: boolean;
  tags?: string[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface WhatsAppBroadcastList {
  id: string;
  user_id: string;
  project_id: string | null;
  name: string;
  description?: string;
  contact_ids: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateContactInput {
  phone_number: string;
  name: string;
  project_id?: string;
  opt_in?: boolean;
  tags?: string[];
  notes?: string;
}

export interface UpdateContactInput {
  name?: string;
  phone_number?: string;
  opt_in?: boolean;
  tags?: string[];
  notes?: string;
}

export interface CreateBroadcastListInput {
  name: string;
  description?: string;
  contact_ids: string[];
  project_id?: string;
}

export interface UpdateBroadcastListInput {
  name?: string;
  description?: string;
  contact_ids?: string[];
  is_active?: boolean;
}

// ========================================
// WhatsApp Contacts CRUD
// ========================================

/**
 * Récupère tous les contacts WhatsApp de l'utilisateur
 */
export async function getWhatsAppContacts(
  projectId?: string
): Promise<WhatsAppContact[]> {
  try {
    log.debug('Fetching WhatsApp contacts', { projectId });

    let query = supabase
      .from('whatsapp_contacts')
      .select('*')
      .order('created_at', { ascending: false });

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data, error } = await query;

    if (error) {
      log.error('Failed to fetch WhatsApp contacts', error);
      throw error;
    }

    log.info('WhatsApp contacts fetched successfully', { count: data?.length || 0 });
    return data || [];
  } catch (error) {
    log.error('Error fetching WhatsApp contacts', error);
    throw error;
  }
}

/**
 * Récupère un contact WhatsApp par son ID
 */
export async function getWhatsAppContactById(
  contactId: string
): Promise<WhatsAppContact | null> {
  try {
    log.debug('Fetching WhatsApp contact by ID', { contactId });

    const { data, error } = await supabase
      .from('whatsapp_contacts')
      .select('*')
      .eq('id', contactId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      log.error('Failed to fetch WhatsApp contact', error);
      throw error;
    }

    return data;
  } catch (error) {
    log.error('Error fetching WhatsApp contact', error);
    throw error;
  }
}

/**
 * Crée un nouveau contact WhatsApp
 */
export async function createWhatsAppContact(
  input: CreateContactInput
): Promise<WhatsAppContact> {
  try {
    log.info('Creating WhatsApp contact', { phone: input.phone_number });

    // Valider le format du numéro
    if (!isValidPhoneNumber(input.phone_number)) {
      throw new Error(
        'Invalid phone number format. Must be international format with country code (e.g., +33612345678)'
      );
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('whatsapp_contacts')
      .insert({
        user_id: user.id,
        project_id: input.project_id || null,
        phone_number: input.phone_number,
        name: input.name,
        opt_in: input.opt_in ?? true,
        tags: input.tags || [],
        notes: input.notes || null,
      })
      .select()
      .single();

    if (error) {
      log.error('Failed to create WhatsApp contact', error);
      throw error;
    }

    log.info('WhatsApp contact created successfully', { contactId: data.id });
    return data;
  } catch (error) {
    log.error('Error creating WhatsApp contact', error);
    throw error;
  }
}

/**
 * Met à jour un contact WhatsApp
 */
export async function updateWhatsAppContact(
  contactId: string,
  updates: UpdateContactInput
): Promise<WhatsAppContact> {
  try {
    log.info('Updating WhatsApp contact', { contactId });

    // Valider le numéro si fourni
    if (updates.phone_number && !isValidPhoneNumber(updates.phone_number)) {
      throw new Error('Invalid phone number format');
    }

    const { data, error } = await supabase
      .from('whatsapp_contacts')
      .update(updates)
      .eq('id', contactId)
      .select()
      .single();

    if (error) {
      log.error('Failed to update WhatsApp contact', error);
      throw error;
    }

    log.info('WhatsApp contact updated successfully', { contactId });
    return data;
  } catch (error) {
    log.error('Error updating WhatsApp contact', error);
    throw error;
  }
}

/**
 * Supprime un contact WhatsApp
 */
export async function deleteWhatsAppContact(contactId: string): Promise<void> {
  try {
    log.info('Deleting WhatsApp contact', { contactId });

    const { error } = await supabase
      .from('whatsapp_contacts')
      .delete()
      .eq('id', contactId);

    if (error) {
      log.error('Failed to delete WhatsApp contact', error);
      throw error;
    }

    log.info('WhatsApp contact deleted successfully', { contactId });
  } catch (error) {
    log.error('Error deleting WhatsApp contact', error);
    throw error;
  }
}

// ========================================
// WhatsApp Broadcast Lists CRUD
// ========================================

/**
 * Récupère toutes les listes de diffusion de l'utilisateur
 */
export async function getBroadcastLists(
  projectId?: string
): Promise<WhatsAppBroadcastList[]> {
  try {
    log.debug('Fetching broadcast lists', { projectId });

    let query = supabase
      .from('whatsapp_broadcast_lists')
      .select('*')
      .order('created_at', { ascending: false });

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data, error } = await query;

    if (error) {
      log.error('Failed to fetch broadcast lists', error);
      throw error;
    }

    log.info('Broadcast lists fetched successfully', { count: data?.length || 0 });
    return data || [];
  } catch (error) {
    log.error('Error fetching broadcast lists', error);
    throw error;
  }
}

/**
 * Récupère une liste de diffusion par son ID
 */
export async function getBroadcastListById(
  listId: string
): Promise<WhatsAppBroadcastList | null> {
  try {
    log.debug('Fetching broadcast list by ID', { listId });

    const { data, error } = await supabase
      .from('whatsapp_broadcast_lists')
      .select('*')
      .eq('id', listId)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      log.error('Failed to fetch broadcast list', error);
      throw error;
    }

    return data;
  } catch (error) {
    log.error('Error fetching broadcast list', error);
    throw error;
  }
}

/**
 * Récupère les contacts d'une liste de diffusion
 */
export async function getBroadcastListContacts(
  listId: string
): Promise<WhatsAppContact[]> {
  try {
    log.debug('Fetching broadcast list contacts', { listId });

    const { data, error } = await supabase.rpc('get_broadcast_list_contacts', {
      list_id: listId,
    });

    if (error) {
      log.error('Failed to fetch broadcast list contacts', error);
      throw error;
    }

    log.info('Broadcast list contacts fetched successfully', {
      listId,
      count: data?.length || 0
    });
    return data || [];
  } catch (error) {
    log.error('Error fetching broadcast list contacts', error);
    throw error;
  }
}

/**
 * Crée une nouvelle liste de diffusion
 */
export async function createBroadcastList(
  input: CreateBroadcastListInput
): Promise<WhatsAppBroadcastList> {
  try {
    log.info('Creating broadcast list', { name: input.name });

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    const { data, error } = await supabase
      .from('whatsapp_broadcast_lists')
      .insert({
        user_id: user.id,
        project_id: input.project_id || null,
        name: input.name,
        description: input.description || null,
        contact_ids: input.contact_ids,
        is_active: true,
      })
      .select()
      .single();

    if (error) {
      log.error('Failed to create broadcast list', error);
      throw error;
    }

    log.info('Broadcast list created successfully', { listId: data.id });
    return data;
  } catch (error) {
    log.error('Error creating broadcast list', error);
    throw error;
  }
}

/**
 * Met à jour une liste de diffusion
 */
export async function updateBroadcastList(
  listId: string,
  updates: UpdateBroadcastListInput
): Promise<WhatsAppBroadcastList> {
  try {
    log.info('Updating broadcast list', { listId });

    const { data, error } = await supabase
      .from('whatsapp_broadcast_lists')
      .update(updates)
      .eq('id', listId)
      .select()
      .single();

    if (error) {
      log.error('Failed to update broadcast list', error);
      throw error;
    }

    log.info('Broadcast list updated successfully', { listId });
    return data;
  } catch (error) {
    log.error('Error updating broadcast list', error);
    throw error;
  }
}

/**
 * Supprime une liste de diffusion
 */
export async function deleteBroadcastList(listId: string): Promise<void> {
  try {
    log.info('Deleting broadcast list', { listId });

    const { error } = await supabase
      .from('whatsapp_broadcast_lists')
      .delete()
      .eq('id', listId);

    if (error) {
      log.error('Failed to delete broadcast list', error);
      throw error;
    }

    log.info('Broadcast list deleted successfully', { listId });
  } catch (error) {
    log.error('Error deleting broadcast list', error);
    throw error;
  }
}

/**
 * Ajoute des contacts à une liste de diffusion
 */
export async function addContactsToList(
  listId: string,
  contactIds: string[]
): Promise<WhatsAppBroadcastList> {
  try {
    log.info('Adding contacts to broadcast list', { listId, count: contactIds.length });

    // Récupérer la liste actuelle
    const list = await getBroadcastListById(listId);
    if (!list) {
      throw new Error('Broadcast list not found');
    }

    // Fusionner les IDs (éviter les doublons)
    const updatedContactIds = Array.from(
      new Set([...list.contact_ids, ...contactIds])
    );

    return updateBroadcastList(listId, { contact_ids: updatedContactIds });
  } catch (error) {
    log.error('Error adding contacts to list', error);
    throw error;
  }
}

/**
 * Retire des contacts d'une liste de diffusion
 */
export async function removeContactsFromList(
  listId: string,
  contactIds: string[]
): Promise<WhatsAppBroadcastList> {
  try {
    log.info('Removing contacts from broadcast list', {
      listId,
      count: contactIds.length
    });

    // Récupérer la liste actuelle
    const list = await getBroadcastListById(listId);
    if (!list) {
      throw new Error('Broadcast list not found');
    }

    // Filtrer les contacts à retirer
    const updatedContactIds = list.contact_ids.filter(
      (id) => !contactIds.includes(id)
    );

    return updateBroadcastList(listId, { contact_ids: updatedContactIds });
  } catch (error) {
    log.error('Error removing contacts from list', error);
    throw error;
  }
}

// ========================================
// Helper Functions
// ========================================

/**
 * Valide le format d'un numéro de téléphone international
 */
export function isValidPhoneNumber(phone: string): boolean {
  // Format: +[code pays][numéro] (10-15 chiffres au total)
  const phoneRegex = /^\+[1-9]\d{9,14}$/;
  return phoneRegex.test(phone);
}

/**
 * Formate un numéro de téléphone au format international
 */
export function formatPhoneNumber(
  phone: string,
  countryCode: string = '33'
): string {
  // Supprime tous les caractères non numériques
  let cleaned = phone.replace(/\D/g, '');

  // Si le numéro commence par 0, on le remplace par le code pays
  if (cleaned.startsWith('0')) {
    cleaned = countryCode + cleaned.slice(1);
  }

  // Ajoute le + si absent
  if (!cleaned.startsWith('+')) {
    cleaned = '+' + cleaned;
  }

  return cleaned;
}

/**
 * Recherche des contacts par nom ou numéro
 */
export async function searchContacts(
  query: string,
  projectId?: string
): Promise<WhatsAppContact[]> {
  try {
    log.debug('Searching contacts', { query, projectId });

    let dbQuery = supabase
      .from('whatsapp_contacts')
      .select('*')
      .or(`name.ilike.%${query}%,phone_number.ilike.%${query}%`)
      .order('created_at', { ascending: false });

    if (projectId) {
      dbQuery = dbQuery.eq('project_id', projectId);
    }

    const { data, error } = await dbQuery;

    if (error) {
      log.error('Failed to search contacts', error);
      throw error;
    }

    log.info('Contact search completed', {
      query,
      results: data?.length || 0
    });
    return data || [];
  } catch (error) {
    log.error('Error searching contacts', error);
    throw error;
  }
}

/**
 * Récupère les contacts qui ont opt-in
 */
export async function getOptInContacts(
  projectId?: string
): Promise<WhatsAppContact[]> {
  try {
    log.debug('Fetching opt-in contacts', { projectId });

    let query = supabase
      .from('whatsapp_contacts')
      .select('*')
      .eq('opt_in', true)
      .order('created_at', { ascending: false });

    if (projectId) {
      query = query.eq('project_id', projectId);
    }

    const { data, error } = await query;

    if (error) {
      log.error('Failed to fetch opt-in contacts', error);
      throw error;
    }

    log.info('Opt-in contacts fetched successfully', {
      count: data?.length || 0
    });
    return data || [];
  } catch (error) {
    log.error('Error fetching opt-in contacts', error);
    throw error;
  }
}

/**
 * Importe plusieurs contacts en batch
 */
export async function importContacts(
  contacts: CreateContactInput[]
): Promise<{ success: WhatsAppContact[]; errors: Array<{ contact: CreateContactInput; error: string }> }> {
  log.info('Importing contacts in batch', { count: contacts.length });

  const success: WhatsAppContact[] = [];
  const errors: Array<{ contact: CreateContactInput; error: string }> = [];

  for (const contact of contacts) {
    try {
      const created = await createWhatsAppContact(contact);
      success.push(created);
    } catch (error) {
      errors.push({
        contact,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  log.info('Contact import completed', {
    total: contacts.length,
    success: success.length,
    errors: errors.length,
  });

  return { success, errors };
}
