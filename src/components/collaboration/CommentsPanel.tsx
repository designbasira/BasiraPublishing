/**
 * CommentsPanel - Panneau de commentaires pour les contenus
 *
 * COLLAB-002: Commentaires internes sur les brouillons
 *
 * Ce composant affiche:
 * - Liste des commentaires avec réponses
 * - Ajout de nouveaux commentaires
 * - Mentions d'utilisateurs
 * - Résolution de commentaires
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MessageSquare,
  Send,
  Reply,
  MoreVertical,
  Check,
  Trash2,
  Edit,
  X,
  Loader2,
  User,
} from 'lucide-react';
import {

import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('CommentsPanel');
  CollaborationService,
  Comment,
  EntityType,
} from '../../services/collaboration';

interface CommentsPanelProps {
  entityType: EntityType;
  entityId: string;
  className?: string;
}

export const CommentsPanel: React.FC<CommentsPanelProps> = ({
  entityType,
  entityId,
  className = '',
}) => {
  const { t } = useTranslation();

  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Charger les commentaires
  const loadComments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await CollaborationService.getComments(entityType, entityId);
      setComments(data);
    } catch (error) {
      log.error('Error loading comments:', error);
    } finally {
      setLoading(false);
    }
  }, [entityType, entityId]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  // Ajouter un commentaire
  const handleAddComment = async () => {
    if (!newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      const comment = await CollaborationService.addComment(
        entityType,
        entityId,
        newComment.trim()
      );

      if (comment) {
        setComments((prev) => [...prev, { ...comment, replies: [] }]);
        setNewComment('');
      }
    } catch (error) {
      log.error('Error adding comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  // Ajouter une réponse
  const handleReply = async (parentId: string) => {
    if (!replyContent.trim() || submitting) return;

    setSubmitting(true);
    try {
      const reply = await CollaborationService.addComment(
        entityType,
        entityId,
        replyContent.trim(),
        parentId
      );

      if (reply) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === parentId
              ? { ...c, replies: [...(c.replies || []), reply] }
              : c
          )
        );
        setReplyingTo(null);
        setReplyContent('');
      }
    } catch (error) {
      log.error('Error adding reply:', error);
    } finally {
      setSubmitting(false);
    }
  };

  // Modifier un commentaire
  const handleEdit = async (commentId: string) => {
    if (!editContent.trim() || submitting) return;

    setSubmitting(true);
    try {
      const success = await CollaborationService.updateComment(commentId, editContent.trim());

      if (success) {
        setComments((prev) =>
          prev.map((c) => {
            if (c.id === commentId) {
              return { ...c, content: editContent.trim() };
            }
            if (c.replies) {
              return {
                ...c,
                replies: c.replies.map((r) =>
                  r.id === commentId ? { ...r, content: editContent.trim() } : r
                ),
              };
            }
            return c;
          })
        );
        setEditingId(null);
        setEditContent('');
      }
    } catch (error) {
      log.error('Error editing comment:', error);
    } finally {
      setSubmitting(false);
    }
  };

  // Supprimer un commentaire
  const handleDelete = async (commentId: string) => {
    if (!window.confirm('Supprimer ce commentaire ?')) return;

    try {
      const success = await CollaborationService.deleteComment(commentId);

      if (success) {
        setComments((prev) =>
          prev
            .filter((c) => c.id !== commentId)
            .map((c) => ({
              ...c,
              replies: c.replies?.filter((r) => r.id !== commentId),
            }))
        );
      }
    } catch (error) {
      log.error('Error deleting comment:', error);
    }
  };

  // Résoudre un commentaire
  const handleResolve = async (commentId: string) => {
    try {
      const success = await CollaborationService.resolveComment(commentId);

      if (success) {
        setComments((prev) =>
          prev.map((c) =>
            c.id === commentId ? { ...c, isResolved: true } : c
          )
        );
      }
    } catch (error) {
      log.error('Error resolving comment:', error);
    }
  };

  // Formatage de la date
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return 'À l\'instant';
    if (diff < 3600000) return `Il y a ${Math.floor(diff / 60000)} min`;
    if (diff < 86400000) return `Il y a ${Math.floor(diff / 3600000)} h`;
    if (diff < 604800000) return `Il y a ${Math.floor(diff / 86400000)} j`;

    return date.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
    });
  };

  // Rendu d'un commentaire
  const renderComment = (comment: Comment, isReply: boolean = false) => (
    <div
      key={comment.id}
      className={`
        ${isReply ? 'ml-8 pl-4 border-l-2 border-gray-200 dark:border-gray-700' : ''}
        ${comment.isResolved ? 'opacity-60' : ''}
      `}
    >
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="flex-shrink-0">
          {comment.user?.avatarUrl ? (
            <img
              src={comment.user.avatarUrl}
              alt={comment.user.displayName || comment.user.email}
              className="w-8 h-8 rounded-full"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
              <User className="w-4 h-4 text-gray-500" />
            </div>
          )}
        </div>

        {/* Contenu */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm">
              {comment.user?.displayName || comment.user?.email || 'Utilisateur'}
            </span>
            <span className="text-xs text-gray-500">{formatDate(comment.createdAt)}</span>
            {comment.isResolved && (
              <span className="text-xs text-green-500 flex items-center gap-1">
                <Check className="w-3 h-3" /> Résolu
              </span>
            )}
          </div>

          {editingId === comment.id ? (
            <div className="mt-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full p-2 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                rows={2}
              />
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => handleEdit(comment.id)}
                  disabled={submitting}
                  className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600 disabled:opacity-50"
                >
                  Enregistrer
                </button>
                <button
                  onClick={() => {
                    setEditingId(null);
                    setEditContent('');
                  }}
                  className="px-3 py-1 text-gray-600 hover:text-gray-800 text-sm"
                >
                  Annuler
                </button>
              </div>
            </div>
          ) : (
            <p className="text-sm mt-1 whitespace-pre-wrap">{comment.content}</p>
          )}

          {/* Actions */}
          {!editingId && (
            <div className="flex items-center gap-2 mt-2">
              {!isReply && !comment.isResolved && (
                <button
                  onClick={() => {
                    setReplyingTo(comment.id);
                    setReplyContent('');
                  }}
                  className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
                >
                  <Reply className="w-3 h-3" /> Répondre
                </button>
              )}
              {!comment.isResolved && (
                <button
                  onClick={() => handleResolve(comment.id)}
                  className="text-xs text-gray-500 hover:text-green-600 flex items-center gap-1"
                >
                  <Check className="w-3 h-3" /> Résoudre
                </button>
              )}
              <button
                onClick={() => {
                  setEditingId(comment.id);
                  setEditContent(comment.content);
                }}
                className="text-xs text-gray-500 hover:text-gray-700 flex items-center gap-1"
              >
                <Edit className="w-3 h-3" /> Modifier
              </button>
              <button
                onClick={() => handleDelete(comment.id)}
                className="text-xs text-gray-500 hover:text-red-600 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> Supprimer
              </button>
            </div>
          )}

          {/* Zone de réponse */}
          {replyingTo === comment.id && (
            <div className="mt-3 flex gap-2">
              <input
                type="text"
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Écrire une réponse..."
                className="flex-1 px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm"
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleReply(comment.id);
                  }
                }}
              />
              <button
                onClick={() => handleReply(comment.id)}
                disabled={!replyContent.trim() || submitting}
                className="px-3 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
              <button
                onClick={() => setReplyingTo(null)}
                className="px-3 py-2 text-gray-500 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Réponses */}
      {comment.replies && comment.replies.length > 0 && (
        <div className="mt-3 space-y-3">
          {comment.replies.map((reply) => renderComment(reply, true))}
        </div>
      )}
    </div>
  );

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-lg ${className}`}>
      {/* Header */}
      <div className="p-4 border-b dark:border-gray-700 flex items-center gap-2">
        <MessageSquare className="w-5 h-5" />
        <h3 className="font-semibold">Commentaires</h3>
        <span className="text-sm text-gray-500">({comments.length})</span>
      </div>

      {/* Liste des commentaires */}
      <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Aucun commentaire</p>
            <p className="text-sm">Soyez le premier à commenter</p>
          </div>
        ) : (
          comments.map((comment) => renderComment(comment))
        )}
      </div>

      {/* Zone d'ajout de commentaire */}
      <div className="p-4 border-t dark:border-gray-700">
        <div className="flex gap-2">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Ajouter un commentaire..."
            className="flex-1 px-3 py-2 border rounded dark:bg-gray-700 dark:border-gray-600 text-sm resize-none"
            rows={2}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                handleAddComment();
              }
            }}
          />
          <button
            onClick={handleAddComment}
            disabled={!newComment.trim() || submitting}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 self-end"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
        <p className="text-xs text-gray-500 mt-1">Ctrl+Entrée pour envoyer</p>
      </div>
    </div>
  );
};

export default CommentsPanel;
