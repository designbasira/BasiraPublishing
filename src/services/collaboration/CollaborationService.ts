/**
 * CollaborationService - Service de gestion de la collaboration
 *
 * COLLAB-001 à COLLAB-004: Système de collaboration complet
 *
 * Ce service gère:
 * - Équipes et membres
 * - Rôles et permissions
 * - Commentaires sur les contenus
 * - Workflows d'approbation
 * - Notifications d'équipe
 */

import { supabase } from '../../lib/supabase';
import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('CollaborationService');

// ============================================================================
// Types
// ============================================================================

export type TeamRole = 'admin' | 'editor' | 'viewer';
export type MemberStatus = 'pending' | 'active' | 'suspended';
export type EntityType = 'draft' | 'scheduled_post' | 'post' | 'media';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';
export type Priority = 'low' | 'normal' | 'high' | 'urgent';

export interface Team {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  ownerId: string;
  settings: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: TeamRole;
  customPermissions: Record<string, boolean>;
  status: MemberStatus;
  invitedBy?: string;
  invitedAt: string;
  joinedAt?: string;
  createdAt: string;
  // Données utilisateur jointes
  user?: {
    email: string;
    displayName?: string;
    avatarUrl?: string;
  };
}

export interface Comment {
  id: string;
  userId: string;
  entityType: EntityType;
  entityId: string;
  content: string;
  parentId?: string;
  mentions: string[];
  isResolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
  // Données jointes
  user?: {
    email: string;
    displayName?: string;
    avatarUrl?: string;
  };
  replies?: Comment[];
}

export interface ApprovalWorkflow {
  id: string;
  teamId: string;
  name: string;
  description?: string;
  steps: ApprovalStep[];
  autoApply: boolean;
  conditions: Record<string, unknown>;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalStep {
  role: TeamRole;
  action: 'review' | 'approve';
  description?: string;
}

export interface ApprovalRequest {
  id: string;
  workflowId?: string;
  entityType: 'draft' | 'scheduled_post';
  entityId: string;
  requestedBy: string;
  requestedAt: string;
  status: ApprovalStatus;
  currentStep: number;
  approvals: ApprovalAction[];
  priority: Priority;
  deadline?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApprovalAction {
  step: number;
  userId: string;
  action: 'approve' | 'reject';
  comment?: string;
  at: string;
}

export interface TeamNotification {
  id: string;
  teamId: string;
  userId: string;
  type: string;
  title: string;
  message?: string;
  data: Record<string, unknown>;
  actionUrl?: string;
  read: boolean;
  readAt?: string;
  createdAt: string;
}

// Permissions par rôle
export const ROLE_PERMISSIONS: Record<TeamRole, string[]> = {
  admin: ['read', 'write', 'delete', 'comment', 'manage_members', 'manage_workflows', 'approve', 'submit_approval'],
  editor: ['read', 'write', 'comment', 'submit_approval'],
  viewer: ['read', 'comment'],
};

// ============================================================================
// Service
// ============================================================================

class CollaborationServiceClass {
  // ============================================================================
  // Teams
  // ============================================================================

  /**
   * Crée une nouvelle équipe
   */
  async createTeam(name: string, description?: string): Promise<Team | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const slug = this.generateSlug(name);

      const { data, error } = await supabase
        .from('teams')
        .insert({
          name,
          slug,
          description,
          owner_id: user.id,
        })
        .select()
        .single();

      if (error) {
        log.error('Error creating team', error);
        return null;
      }

      // Ajouter le créateur comme admin
      await supabase.from('team_members').insert({
        team_id: data.id,
        user_id: user.id,
        role: 'admin',
        status: 'active',
        joined_at: new Date().toISOString(),
      });

      return this.mapDbToTeam(data);
    } catch (error) {
      log.error('Error in createTeam', error);
      return null;
    }
  }

  /**
   * Récupère les équipes de l'utilisateur
   */
  async getMyTeams(): Promise<Team[]> {
    try {
      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .order('name');

      if (error) {
        log.error('Error fetching teams', error);
        return [];
      }

      return data.map(this.mapDbToTeam);
    } catch (error) {
      log.error('Error in getMyTeams', error);
      return [];
    }
  }

  /**
   * Récupère une équipe par ID
   */
  async getTeam(teamId: string): Promise<Team | null> {
    try {
      const { data, error } = await supabase
        .from('teams')
        .select('*')
        .eq('id', teamId)
        .single();

      if (error) {
        log.error('Error fetching team', error);
        return null;
      }

      return this.mapDbToTeam(data);
    } catch (error) {
      log.error('Error in getTeam', error);
      return null;
    }
  }

  // ============================================================================
  // Team Members
  // ============================================================================

  /**
   * Récupère les membres d'une équipe
   */
  async getTeamMembers(teamId: string): Promise<TeamMember[]> {
    try {
      const { data, error } = await supabase
        .from('team_members')
        .select(`
          *,
          user:auth.users(email, raw_user_meta_data)
        `)
        .eq('team_id', teamId)
        .order('role');

      if (error) {
        log.error('Error fetching team members', error);
        return [];
      }

      return data.map((item) => this.mapDbToTeamMember(item));
    } catch (error) {
      log.error('Error in getTeamMembers', error);
      return [];
    }
  }

  /**
   * Invite un membre à l'équipe
   */
  async inviteMember(teamId: string, email: string, role: TeamRole = 'viewer'): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('invite_team_member', {
        p_team_id: teamId,
        p_email: email,
        p_role: role,
      });

      if (error) {
        log.error('Error inviting member', error);
        return false;
      }

      return !!data;
    } catch (error) {
      log.error('Error in inviteMember', error);
      return false;
    }
  }

  /**
   * Accepte une invitation
   */
  async acceptInvitation(memberId: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('accept_team_invitation', {
        p_member_id: memberId,
      });

      if (error) {
        log.error('Error accepting invitation', error);
        return false;
      }

      return data;
    } catch (error) {
      log.error('Error in acceptInvitation', error);
      return false;
    }
  }

  /**
   * Met à jour le rôle d'un membre
   */
  async updateMemberRole(memberId: string, newRole: TeamRole): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('team_members')
        .update({ role: newRole })
        .eq('id', memberId);

      if (error) {
        log.error('Error updating member role', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error in updateMemberRole', error);
      return false;
    }
  }

  /**
   * Retire un membre de l'équipe
   */
  async removeMember(memberId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', memberId);

      if (error) {
        log.error('Error removing member', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error in removeMember', error);
      return false;
    }
  }

  /**
   * Vérifie si un utilisateur a une permission
   */
  async hasPermission(teamId: string, permission: string): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('check_team_permission', {
        p_user_id: (await supabase.auth.getUser()).data.user?.id,
        p_team_id: teamId,
        p_permission: permission,
      });

      if (error) {
        log.error('Error checking permission', error);
        return false;
      }

      return data;
    } catch (error) {
      log.error('Error in hasPermission', error);
      return false;
    }
  }

  // ============================================================================
  // Comments
  // ============================================================================

  /**
   * Récupère les commentaires d'une entité
   */
  async getComments(entityType: EntityType, entityId: string): Promise<Comment[]> {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*')
        .eq('entity_type', entityType)
        .eq('entity_id', entityId)
        .is('deleted_at', null)
        .order('created_at', { ascending: true });

      if (error) {
        log.error('Error fetching comments', error);
        return [];
      }

      // Organiser en arbre (parents avec replies)
      const comments = data.map(this.mapDbToComment);
      const rootComments = comments.filter((c) => !c.parentId);

      for (const comment of rootComments) {
        comment.replies = comments.filter((c) => c.parentId === comment.id);
      }

      return rootComments;
    } catch (error) {
      log.error('Error in getComments', error);
      return [];
    }
  }

  /**
   * Ajoute un commentaire
   */
  async addComment(
    entityType: EntityType,
    entityId: string,
    content: string,
    parentId?: string,
    mentions?: string[]
  ): Promise<Comment | null> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return null;

      const { data, error } = await supabase
        .from('comments')
        .insert({
          user_id: user.id,
          entity_type: entityType,
          entity_id: entityId,
          content,
          parent_id: parentId,
          mentions: mentions || [],
        })
        .select()
        .single();

      if (error) {
        log.error('Error adding comment', error);
        return null;
      }

      return this.mapDbToComment(data);
    } catch (error) {
      log.error('Error in addComment', error);
      return null;
    }
  }

  /**
   * Met à jour un commentaire
   */
  async updateComment(commentId: string, content: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('comments')
        .update({ content })
        .eq('id', commentId);

      if (error) {
        log.error('Error updating comment', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error in updateComment', error);
      return false;
    }
  }

  /**
   * Supprime un commentaire (soft delete)
   */
  async deleteComment(commentId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('comments')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', commentId);

      if (error) {
        log.error('Error deleting comment', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error in deleteComment', error);
      return false;
    }
  }

  /**
   * Résout un commentaire
   */
  async resolveComment(commentId: string): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { error } = await supabase
        .from('comments')
        .update({
          is_resolved: true,
          resolved_by: user.id,
          resolved_at: new Date().toISOString(),
        })
        .eq('id', commentId);

      if (error) {
        log.error('Error resolving comment', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error in resolveComment', error);
      return false;
    }
  }

  // ============================================================================
  // Approval Workflows
  // ============================================================================

  /**
   * Crée un workflow d'approbation
   */
  async createWorkflow(
    teamId: string,
    name: string,
    steps: ApprovalStep[],
    options: { description?: string; autoApply?: boolean; conditions?: Record<string, unknown> } = {}
  ): Promise<ApprovalWorkflow | null> {
    try {
      const { data, error } = await supabase
        .from('approval_workflows')
        .insert({
          team_id: teamId,
          name,
          description: options.description,
          steps,
          auto_apply: options.autoApply || false,
          conditions: options.conditions || {},
        })
        .select()
        .single();

      if (error) {
        log.error('Error creating workflow', error);
        return null;
      }

      return this.mapDbToWorkflow(data);
    } catch (error) {
      log.error('Error in createWorkflow', error);
      return null;
    }
  }

  /**
   * Récupère les workflows d'une équipe
   */
  async getWorkflows(teamId: string): Promise<ApprovalWorkflow[]> {
    try {
      const { data, error } = await supabase
        .from('approval_workflows')
        .select('*')
        .eq('team_id', teamId)
        .eq('is_active', true)
        .order('name');

      if (error) {
        log.error('Error fetching workflows', error);
        return [];
      }

      return data.map(this.mapDbToWorkflow);
    } catch (error) {
      log.error('Error in getWorkflows', error);
      return [];
    }
  }

  /**
   * Soumet une demande d'approbation
   */
  async submitForApproval(
    entityType: 'draft' | 'scheduled_post',
    entityId: string,
    options: { workflowId?: string; priority?: Priority; deadline?: Date } = {}
  ): Promise<ApprovalRequest | null> {
    try {
      const { data, error } = await supabase.rpc('submit_for_approval', {
        p_entity_type: entityType,
        p_entity_id: entityId,
        p_workflow_id: options.workflowId,
        p_priority: options.priority || 'normal',
        p_deadline: options.deadline?.toISOString(),
      });

      if (error) {
        log.error('Error submitting for approval', error);
        return null;
      }

      // Récupérer la demande créée
      const { data: request } = await supabase
        .from('approval_requests')
        .select('*')
        .eq('id', data)
        .single();

      return request ? this.mapDbToApprovalRequest(request) : null;
    } catch (error) {
      log.error('Error in submitForApproval', error);
      return null;
    }
  }

  /**
   * Récupère les demandes d'approbation en attente
   */
  async getPendingApprovals(teamId?: string): Promise<ApprovalRequest[]> {
    try {
      const { data, error } = await supabase
        .from('approval_requests')
        .select('*')
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (error) {
        log.error('Error fetching pending approvals', error);
        return [];
      }

      return data.map(this.mapDbToApprovalRequest);
    } catch (error) {
      log.error('Error in getPendingApprovals', error);
      return [];
    }
  }

  /**
   * Approuve ou rejette une demande
   */
  async processApproval(
    requestId: string,
    action: 'approve' | 'reject',
    comment?: string
  ): Promise<boolean> {
    try {
      const { data, error } = await supabase.rpc('process_approval', {
        p_request_id: requestId,
        p_action: action,
        p_comment: comment,
      });

      if (error) {
        log.error('Error processing approval', error);
        return false;
      }

      return data;
    } catch (error) {
      log.error('Error in processApproval', error);
      return false;
    }
  }

  // ============================================================================
  // Notifications
  // ============================================================================

  /**
   * Récupère les notifications de l'utilisateur
   */
  async getNotifications(unreadOnly: boolean = false): Promise<TeamNotification[]> {
    try {
      let query = supabase
        .from('team_notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (unreadOnly) {
        query = query.eq('read', false);
      }

      const { data, error } = await query;

      if (error) {
        log.error('Error fetching notifications', error);
        return [];
      }

      return data.map(this.mapDbToNotification);
    } catch (error) {
      log.error('Error in getNotifications', error);
      return [];
    }
  }

  /**
   * Marque une notification comme lue
   */
  async markAsRead(notificationId: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('team_notifications')
        .update({ read: true, read_at: new Date().toISOString() })
        .eq('id', notificationId);

      if (error) {
        log.error('Error marking notification as read', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error in markAsRead', error);
      return false;
    }
  }

  /**
   * Marque toutes les notifications comme lues
   */
  async markAllAsRead(): Promise<boolean> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return false;

      const { error } = await supabase
        .from('team_notifications')
        .update({ read: true, read_at: new Date().toISOString() })
        .eq('user_id', user.id)
        .eq('read', false);

      if (error) {
        log.error('Error marking all as read', error);
        return false;
      }

      return true;
    } catch (error) {
      log.error('Error in markAllAsRead', error);
      return false;
    }
  }

  /**
   * Compte les notifications non lues
   */
  async getUnreadCount(): Promise<number> {
    try {
      const { count, error } = await supabase
        .from('team_notifications')
        .select('*', { count: 'exact', head: true })
        .eq('read', false);

      if (error) {
        log.error('Error counting unread notifications', error);
        return 0;
      }

      return count || 0;
    } catch (error) {
      log.error('Error in getUnreadCount', error);
      return 0;
    }
  }

  // ============================================================================
  // Helpers
  // ============================================================================

  private generateSlug(name: string): string {
    return name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  private mapDbToTeam(data: Record<string, unknown>): Team {
    return {
      id: data.id as string,
      name: data.name as string,
      slug: data.slug as string,
      description: data.description as string | undefined,
      logoUrl: data.logo_url as string | undefined,
      ownerId: data.owner_id as string,
      settings: (data.settings as Record<string, unknown>) || {},
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    };
  }

  private mapDbToTeamMember(data: Record<string, unknown>): TeamMember {
    const user = data.user as Record<string, unknown> | undefined;
    return {
      id: data.id as string,
      teamId: data.team_id as string,
      userId: data.user_id as string,
      role: data.role as TeamRole,
      customPermissions: (data.custom_permissions as Record<string, boolean>) || {},
      status: data.status as MemberStatus,
      invitedBy: data.invited_by as string | undefined,
      invitedAt: data.invited_at as string,
      joinedAt: data.joined_at as string | undefined,
      createdAt: data.created_at as string,
      user: user
        ? {
            email: user.email as string,
            displayName: (user.raw_user_meta_data as Record<string, unknown>)?.display_name as string,
            avatarUrl: (user.raw_user_meta_data as Record<string, unknown>)?.avatar_url as string,
          }
        : undefined,
    };
  }

  private mapDbToComment(data: Record<string, unknown>): Comment {
    return {
      id: data.id as string,
      userId: data.user_id as string,
      entityType: data.entity_type as EntityType,
      entityId: data.entity_id as string,
      content: data.content as string,
      parentId: data.parent_id as string | undefined,
      mentions: (data.mentions as string[]) || [],
      isResolved: data.is_resolved as boolean,
      resolvedBy: data.resolved_by as string | undefined,
      resolvedAt: data.resolved_at as string | undefined,
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    };
  }

  private mapDbToWorkflow(data: Record<string, unknown>): ApprovalWorkflow {
    return {
      id: data.id as string,
      teamId: data.team_id as string,
      name: data.name as string,
      description: data.description as string | undefined,
      steps: (data.steps as ApprovalStep[]) || [],
      autoApply: data.auto_apply as boolean,
      conditions: (data.conditions as Record<string, unknown>) || {},
      isActive: data.is_active as boolean,
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    };
  }

  private mapDbToApprovalRequest(data: Record<string, unknown>): ApprovalRequest {
    return {
      id: data.id as string,
      workflowId: data.workflow_id as string | undefined,
      entityType: data.entity_type as 'draft' | 'scheduled_post',
      entityId: data.entity_id as string,
      requestedBy: data.requested_by as string,
      requestedAt: data.requested_at as string,
      status: data.status as ApprovalStatus,
      currentStep: data.current_step as number,
      approvals: (data.approvals as ApprovalAction[]) || [],
      priority: data.priority as Priority,
      deadline: data.deadline as string | undefined,
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    };
  }

  private mapDbToNotification(data: Record<string, unknown>): TeamNotification {
    return {
      id: data.id as string,
      teamId: data.team_id as string,
      userId: data.user_id as string,
      type: data.type as string,
      title: data.title as string,
      message: data.message as string | undefined,
      data: (data.data as Record<string, unknown>) || {},
      actionUrl: data.action_url as string | undefined,
      read: data.read as boolean,
      readAt: data.read_at as string | undefined,
      createdAt: data.created_at as string,
    };
  }
}

export const CollaborationService = new CollaborationServiceClass();
export default CollaborationService;
