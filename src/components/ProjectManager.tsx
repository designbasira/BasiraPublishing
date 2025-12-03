/**
 * ProjectManager - Gestion complète des projets
 *
 * @description Composant pour créer, éditer, supprimer des projets et gérer leurs comptes
 * Utilisé dans la page ConnectedAccountsPage
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import {
  FolderOpen,
  Plus,
  Trash2,
  Edit,
  Check,
  X,
  Layers,
  RefreshCw,
  XCircle,
  Link,
} from 'lucide-react';
import {
  getAllProjects,
  getProjectWithAccounts,
  createProject,
  updateProject,
  deleteProject,
  removeAccountFromProject,
  uploadProjectImage,
} from '../api/projectsApi';
import { getAllConnectedAccounts } from '../api/socialConnectionsApi';
import { ProjectWithStats, ProjectWithAccounts, PROJECT_COLORS } from '../types/project';
import { SocialAccount } from '../types/social';
import { useTranslation } from 'react-i18next';
import { getPlatformMetadata } from '../constants/socialPlatforms';
import { useTheme } from '../contexts/ThemeContext';

interface SocialAccountFromParent {
  id: number;
  platform: string;
  username: string;
  icon: any;
  connected: boolean;
  followers: string;
  color: string;
  dbId?: string;
  postsCount?: number;
  lastSync?: string;
}

interface ProjectManagerProps {
  onProjectSelect?: (projectId: string | null) => void;
  selectedProjectId?: string | null;
  availableSocialAccounts?: SocialAccountFromParent[];
  onConnectAccount?: (account: SocialAccountFromParent, projectId?: string, existingAccountId?: string) => Promise<void>;
  onRefreshAccount?: (account: SocialAccountFromParent) => Promise<void>;
}

export function ProjectManager({
  onProjectSelect,
  selectedProjectId,
  availableSocialAccounts = [],
  onConnectAccount,
  onRefreshAccount,
}: ProjectManagerProps = {}) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [allAccounts, setAllAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingProject, setLoadingProject] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectWithAccounts | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectWithAccounts | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formColor, setFormColor] = useState('#D4AF37');
  const [formImage, setFormImage] = useState<File | null>(null);
  const [formImagePreview, setFormImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  // Load selected project when selectedProjectId changes
  useEffect(() => {
    if (selectedProjectId) {
      setLoadingProject(true);
      loadSelectedProject(selectedProjectId).finally(() => {
        setLoadingProject(false);
      });
    } else {
      setSelectedProject(null);
      setLoadingProject(false);
    }
  }, [selectedProjectId]);

  const loadData = async () => {
    setLoading(true);
    const [projectsResult, accountsResult] = await Promise.all([
      getAllProjects(),
      getAllConnectedAccounts(),
    ]);

    if (projectsResult.success && projectsResult.data) {
      setProjects(projectsResult.data);
    }

    if (accountsResult.success && accountsResult.data) {
      setAllAccounts(accountsResult.data);
    }

    setLoading(false);
  };

  const handleCreateProject = async () => {
    // Prevent double submission
    if (isSubmitting) return;

    if (!formName.trim()) {
      alert(t('dashboard.project_manager.alerts.name_required'));
      return;
    }

    setIsSubmitting(true);

    try {
      let coverImageUrl: string | undefined = undefined;

      // Upload image if one is selected
      if (formImage) {
        const uploadResult = await uploadProjectImage(formImage);
        if (uploadResult.success && uploadResult.data) {
          coverImageUrl = uploadResult.data;
        } else {
          alert(uploadResult.error || 'Failed to upload image');
          setIsSubmitting(false);
          return;
        }
      }

      const result = await createProject({
        name: formName.trim(),
        description: formDescription.trim() || undefined,
        color: formColor,
        cover_image: coverImageUrl,
      });

      if (result.success) {
        await loadData();
        setShowCreateDialog(false);
        resetForm();
      } else {
        alert(result.error || t('dashboard.project_manager.alerts.create_error'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateProject = async () => {
    if (!editingProject) return;

    let coverImageUrl: string | undefined = undefined;

    // Upload new image if one is selected
    if (formImage) {
      const uploadResult = await uploadProjectImage(formImage, editingProject.id);
      if (uploadResult.success && uploadResult.data) {
        coverImageUrl = uploadResult.data;
      } else {
        alert(uploadResult.error || 'Failed to upload image');
        return;
      }
    }

    const result = await updateProject(editingProject.id, {
      name: formName.trim(),
      description: formDescription.trim() || undefined,
      color: formColor,
      cover_image: coverImageUrl,
    });

    if (result.success) {
      await loadData();
      setEditingProject(null);
      resetForm();
    } else {
      alert(result.error || t('dashboard.project_manager.alerts.update_error'));
    }
  };

  const handleDeleteProject = async (projectId: string, projectName: string) => {
    if (!confirm(t('dashboard.project_manager.alerts.confirm_delete', { name: projectName }))) {
      return;
    }

    const result = await deleteProject(projectId);

    if (result.success) {
      await loadData();
      if (expandedProjectId === projectId) {
        setExpandedProjectId(null);
      }
    } else {
      alert(result.error || t('dashboard.project_manager.alerts.delete_error'));
    }
  };

  const handleToggleAccount = async (projectId: string, accountId: string, isCurrentlyInProject: boolean) => {
    console.log('[ProjectManager] handleToggleAccount called:', {
      projectId,
      accountId,
      isCurrentlyInProject,
    });

    // NOUVEAU: Avec les comptes indépendants par projet, on ne peut que supprimer
    // Pour ajouter un compte, il faut passer par le flux OAuth qui crée un nouveau compte pour ce projet
    if (isCurrentlyInProject) {
      const result = await removeAccountFromProject(projectId, accountId);
      if (!result.success) {
        alert(result.error || t('dashboard.project_manager.alerts.remove_account_error'));
        return;
      }
    } else {
      // L'ajout de compte se fait maintenant via OAuth avec le projectId
      alert('Pour ajouter un compte, utilisez le bouton "Add an account" qui vous redirigera vers OAuth.');
      return;
    }

    // Reload selected project if it's the current one
    if (selectedProjectId === projectId) {
      await loadSelectedProject(projectId);
    }
    await loadData();
  };

  const loadSelectedProject = async (projectId: string) => {
    const result = await getProjectWithAccounts(projectId);
    if (result.success && result.data) {
      setSelectedProject(result.data);
    }
  };

  const handleSelectProject = (projectId: string) => {
    console.log('[ProjectManager] handleSelectProject called with:', projectId);
    console.log('[ProjectManager] Current location:', window.location.pathname);

    // Navigate to /projets/:projectId
    navigate(`/projets/${projectId}`);

    console.log('[ProjectManager] After navigate, location:', window.location.pathname);

    // Also call the callback if provided (for backward compatibility)
    if (onProjectSelect) {
      onProjectSelect(projectId);
    }
  };

  const handleRemoveAccountFromProject = async (projectId: string, accountId: string) => {
    if (!confirm('Voulez-vous retirer ce réseau social du projet ? Le compte sera supprimé de ce projet uniquement.')) {
      return;
    }

    try {
      // NOUVEAU: Avec les comptes indépendants, on supprime simplement le compte
      // Cela n'affecte pas les autres projets car chaque projet a ses propres comptes
      const result = await removeAccountFromProject(projectId, accountId);
      if (result.success) {
        await loadSelectedProject(projectId);
        await loadData();
        alert('Le réseau social a été retiré du projet.');
      } else {
        alert(result.error || t('dashboard.project_manager.alerts.remove_account_error'));
      }
    } catch (err) {
      console.error('Error removing account from project:', err);
      alert('Une erreur est survenue');
    }
  };

  const handleDisconnectAccount = async (accountId: string, platform: string, username: string) => {
    if (!confirm(`Voulez-vous déconnecter ${platform} (@${username}) ? Le compte restera dans vos projets mais sera marqué comme déconnecté.`)) {
      return;
    }

    try {
      const { supabase } = await import('../lib/supabase');

      console.log('[ProjectManager] Disconnecting account:', { accountId, platform, username });

      // Marquer le compte comme déconnecté dans la base de données
      const { data, error } = await supabase
        .from('social_connections')
        .update({
          connected: false,
          access_token: null,
          refresh_token: null
        })
        .eq('id', accountId)
        .select();

      if (error) {
        console.error('Error disconnecting account:', error);
        alert('Erreur lors de la déconnexion du compte');
        return;
      }

      console.log('[ProjectManager] Account disconnected:', data);

      // Recharger les données
      if (selectedProjectId) {
        console.log('[ProjectManager] Reloading selected project:', selectedProjectId);
        await loadSelectedProject(selectedProjectId);
      }
      await loadData();

      alert(`${platform} (@${username}) a été déconnecté avec succès`);
    } catch (err) {
      console.error('Error in handleDisconnectAccount:', err);
      alert('Une erreur est survenue lors de la déconnexion');
    }
  };

  const startEdit = (project: ProjectWithStats) => {
    setFormName(project.name);
    setFormDescription(project.description || '');
    setFormColor(project.color);
    // We need to load full project with accounts
    loadProjectForEdit(project.id);
  };

  const loadProjectForEdit = async (projectId: string) => {
    const result = await getProjectWithAccounts(projectId);
    if (result.success && result.data) {
      setEditingProject(result.data);
    }
  };

  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormColor('#D4AF37');
    setFormImage(null);
    setFormImagePreview(null);
  };

  const cancelEdit = () => {
    setEditingProject(null);
    resetForm();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold border-t-transparent mx-auto mb-3"></div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Chargement des projets...
          </p>
        </div>
      </div>
    );
  }

  // Show loading when navigating to a specific project
  if (loadingProject || (selectedProjectId && !selectedProject)) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-gold border-t-transparent mx-auto mb-3"></div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Ouverture du projet...
          </p>
        </div>
      </div>
    );
  }

  // If a project is selected, show detailed view
  if (selectedProject) {
    return (
      <ProjectDetailView
        project={selectedProject}
        allAccounts={allAccounts}
        availableSocialAccounts={availableSocialAccounts}
        onBack={() => onProjectSelect?.(null)}
        onRemoveAccount={handleRemoveAccountFromProject}
        onDisconnectAccount={handleDisconnectAccount}
        onToggleAccount={handleToggleAccount}
        onConnectAccount={onConnectAccount}
        onRefreshAccount={onRefreshAccount}
        selectedProjectId={selectedProjectId}
        loadSelectedProject={loadSelectedProject}
        theme={theme}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-gold" />
          <h2 className="text-xl font-semibold">{t('dashboard.project_manager.title')}</h2>
        </div>
        <Button
          onClick={() => setShowCreateDialog(true)}
          className="gold-gradient hover:gold-glow"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t('dashboard.project_manager.new_project_button')}
        </Button>
      </div>

      {/* Projects List */}
      {projects.length === 0 ? (
        <Card
          className="p-8 text-center"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <FolderOpen className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--text-secondary)' }} />
          <p className="mb-4" style={{ color: 'var(--text-secondary)' }}>
            {t('dashboard.project_manager.no_projects_message')}
          </p>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="gold-gradient hover:gold-glow"
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('dashboard.project_manager.create_first_project')}
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <ProjectFolderCard
              key={project.id}
              project={project}
              onClick={() => handleSelectProject(project.id)}
              onEdit={() => startEdit(project)}
              onDelete={() => handleDeleteProject(project.id, project.name)}
              theme={theme}
            />
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <AnimatePresence>
        {(showCreateDialog || editingProject) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
              backgroundColor: theme === 'light' ? 'rgba(60, 42, 24, 0.6)' : 'rgba(0, 0, 0, 0.6)',
              backdropFilter: 'blur(8px)',
            }}
            onClick={() => {
              setShowCreateDialog(false);
              cancelEdit();
            }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="rounded-xl p-6 max-w-md w-full"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                border: '1px solid',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-heading)' }}>
                {editingProject ? t('dashboard.project_manager.dialog.edit_title') : t('dashboard.project_manager.dialog.create_title')}
              </h3>

              <div className="space-y-4">
                {/* Name */}
                <div>
                  <label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-primary)' }}>
                    {t('dashboard.project_manager.dialog.name_label')}
                  </label>
                  <Input
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder={t('dashboard.project_manager.dialog.name_placeholder')}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-primary)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-primary)' }}>
                    {t('dashboard.project_manager.dialog.description_label')}
                  </label>
                  <Input
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    placeholder={t('dashboard.project_manager.dialog.description_placeholder')}
                    style={{
                      backgroundColor: 'var(--bg-elevated)',
                      borderColor: 'var(--border-primary)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>

                {/* Color */}
                <div>
                  <label className="text-sm font-medium mb-2 block">{t('dashboard.project_manager.dialog.color_label')}</label>
                  <div className="flex gap-3 flex-wrap">
                    {PROJECT_COLORS.map((colorOption) => (
                      <button
                        key={colorOption.value}
                        onClick={() => setFormColor(colorOption.value)}
                        className={`rounded-full transition-all duration-200 ${
                          formColor === colorOption.value
                            ? 'w-12 h-12 ring-4 ring-gold ring-offset-2 shadow-lg'
                            : 'w-8 h-8 hover:w-10 hover:h-10 hover:shadow-md'
                        }`}
                        style={{
                          backgroundColor: colorOption.value,
                          transform: formColor === colorOption.value ? 'translateY(-2px)' : 'none',
                        }}
                        title={colorOption.name}
                      />
                    ))}
                  </div>
                </div>

                {/* Cover Image */}
                <div>
                  <label className="text-sm font-medium mb-2 block" style={{ color: 'var(--text-primary)' }}>
                    {t('dashboard.project_manager.dialog.image_label')} (optional)
                  </label>
                  <div className="space-y-3">
                    {formImagePreview && (
                      <div className="relative w-full h-32 rounded-lg overflow-hidden">
                        <img src={formImagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <button
                          onClick={() => {
                            setFormImage(null);
                            setFormImagePreview(null);
                          }}
                          className="absolute top-2 right-2 p-1 bg-red-500 rounded-full hover:bg-red-600 transition-colors"
                        >
                          <X className="w-4 h-4 text-white" />
                        </button>
                      </div>
                    )}
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setFormImage(file);
                          const reader = new FileReader();
                          reader.onloadend = () => {
                            setFormImagePreview(reader.result as string);
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        borderColor: 'var(--border-primary)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-4">
                  <Button
                    type="button"
                    onClick={editingProject ? handleUpdateProject : handleCreateProject}
                    className="flex-1 gold-gradient hover:gold-glow"
                    disabled={isSubmitting || !formName.trim()}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                        {t('dashboard.project_manager.dialog.creating')}
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        {editingProject ? t('dashboard.project_manager.dialog.save_button') : t('dashboard.project_manager.dialog.create_button')}
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    onClick={() => {
                      setShowCreateDialog(false);
                      cancelEdit();
                    }}
                    variant="outline"
                    className="border-red-500/30 hover:bg-red-500/10 text-red-400"
                    disabled={isSubmitting}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ProjectFolderCard - Compact card for project list
interface ProjectFolderCardProps {
  project: ProjectWithStats;
  onClick: () => void;
  onEdit: () => void;
  onDelete: () => void;
  theme: string;
}

function ProjectFolderCard({ project, onClick, onEdit, onDelete, theme }: ProjectFolderCardProps) {
  const { t } = useTranslation();

  // Debug: Log si l'image existe
  console.log('ProjectFolderCard - project:', project.name, 'cover_image:', project.cover_image);

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="p-6 cursor-pointer transition-all hover:shadow-lg overflow-hidden"
        style={{
          backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
          borderColor: 'var(--border-primary)',
          backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
        }}
        onClick={onClick}
      >
        <div className="flex flex-col gap-4">
          {/* Cover Image */}
          {project.cover_image ? (
            <div className="relative w-full h-32 -mt-6 -mx-6 mb-2 overflow-hidden">
              <img
                src={project.cover_image}
                alt={project.name}
                className="w-full h-full object-cover"
                onError={(e) => {
                  console.error('Failed to load image:', project.cover_image);
                  e.currentTarget.style.display = 'none';
                }}
                onLoad={() => console.log('Image loaded successfully:', project.cover_image)}
              />
              <div
                className="absolute inset-0"
                style={{
                  background: `linear-gradient(to bottom, transparent 0%, ${theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)'} 100%)`,
                }}
              />
            </div>
          ) : (
            <div className="text-xs" style={{ color: theme === 'light' ? '#000000' : '#9CA3AF' }}>No cover image</div>
          )}

          {/* Folder Icon & Color */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FolderOpen
                className="w-10 h-10"
                style={{ color: project.color }}
              />
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: project.color }}
              />
            </div>
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={onEdit}
                className="h-8 w-8 p-0 flex items-center justify-center rounded hover:bg-gold/10"
                style={{ color: '#374151' }}
                onMouseEnter={(e) => e.currentTarget.style.color = '#CA8A04'}
                onMouseLeave={(e) => e.currentTarget.style.color = '#374151'}
              >
                <Edit className="w-4 h-4" />
              </button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onDelete}
                className="hover:bg-red-500/10 text-red-400 h-8 w-8 p-0"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Project Info */}
          <div>
            <h3 className="font-semibold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>
              {project.name}
            </h3>
            {project.description && (
              <p className="text-sm line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                {project.description}
              </p>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-primary)' }}>
            <Badge className="bg-gold/20 text-gold border-gold/30">
              {t('dashboard.project_manager.accounts_count', { count: project.accounts_count })}
            </Badge>
            <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              Cliquez pour ouvrir
            </span>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

// ProjectDetailView - Full detailed view of a project
interface ProjectDetailViewProps {
  project: ProjectWithAccounts;
  allAccounts: SocialAccount[];
  availableSocialAccounts: SocialAccountFromParent[];
  onBack: () => void;
  onRemoveAccount: (projectId: string, accountId: string) => void;
  onDisconnectAccount: (accountId: string, platform: string, username: string) => void;
  onToggleAccount: (projectId: string, accountId: string, isInProject: boolean) => void;
  onConnectAccount?: (account: SocialAccountFromParent, projectId?: string, existingAccountId?: string) => Promise<void>;
  onRefreshAccount?: (account: SocialAccountFromParent) => Promise<void>;
  selectedProjectId: string | null;
  loadSelectedProject: (projectId: string) => Promise<void>;
  theme: string;
}

function ProjectDetailView({
  project,
  allAccounts,
  availableSocialAccounts,
  onBack,
  onRemoveAccount,
  onDisconnectAccount,
  onToggleAccount,
  onConnectAccount,
  onRefreshAccount,
  selectedProjectId,
  loadSelectedProject,
  theme
}: ProjectDetailViewProps) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState<Record<number, boolean>>({});
  const [showAddAccountDialog, setShowAddAccountDialog] = useState(false);
  const [hiddenAccountIds, setHiddenAccountIds] = useState<Set<string>>(new Set());

  // Trier les comptes du projet par nom de plateforme
  const sortedProjectAccounts = [...project.accounts].sort((a, b) =>
    a.platform.localeCompare(b.platform)
  );

  const projectAccountIds = project.accounts.map(acc => acc.id);

  // Comptes connectés disponibles pour ajout au projet (non déjà dans le projet)
  const connectedAccountsNotInProject = availableSocialAccounts.filter(
    acc => acc.connected && !projectAccountIds.includes(acc.dbId || '')
  );

  // Debug logging
  console.log('[ProjectDetailView] Project accounts IDs:', projectAccountIds);
  console.log('[ProjectDetailView] Available social accounts:', availableSocialAccounts.map(a => ({
    platform: a.platform,
    connected: a.connected,
    dbId: a.dbId,
    dbIdType: typeof a.dbId,
  })));
  console.log('[ProjectDetailView] Connected accounts not in project:', connectedAccountsNotInProject.map(a => ({
    platform: a.platform,
    dbId: a.dbId,
  })));

  return (
    <div className="space-y-6">
      {/* Header with back button */}
      <div className="flex items-center gap-4">
        <Button
          onClick={onBack}
          variant="ghost"
          className="hover:bg-gold/10"
        >
          <X className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3 flex-1">
          <FolderOpen className="w-8 h-8" style={{ color: project.color }} />
          <div>
            <h2 className="text-2xl font-bold" style={{ color: 'var(--text-heading)' }}>
              {project.name}
            </h2>
            {project.description && (
              <p style={{ color: 'var(--text-secondary)' }}>{project.description}</p>
            )}
          </div>
        </div>
        <Button
          onClick={() => setShowAddAccountDialog(true)}
          className="gold-gradient"
        >
          <Plus className="w-4 h-4 mr-2" />
          {t('dashboard.project_manager.add_button')}
        </Button>
      </div>

      {/* Dialog: Add Account to Project */}
      {showAddAccountDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.7)' : 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={() => setShowAddAccountDialog(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="rounded-xl p-6 max-w-2xl w-full max-h-[75vh] overflow-y-auto"
            style={{
              backgroundColor: theme === 'light' ? '#F5F0E8' : 'var(--bg-secondary)',
              borderColor: 'var(--border-primary)',
              border: '1px solid',
            }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold" style={{ color: 'var(--text-heading)' }}>
                {t('dashboard.project_manager.add_account_dialog.title')}
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAddAccountDialog(false)}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>

            <p className="mb-6 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t('dashboard.project_manager.add_account_dialog.description')}
            </p>

            {/* All platforms to connect */}
            <div>
              <h4 className="font-medium mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('dashboard.project_manager.add_account_dialog.connect_new_account')}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[40vh] overflow-y-auto p-6">
                {availableSocialAccounts
                  .sort((a, b) => a.platform.localeCompare(b.platform))
                  .map((account) => {
                    const Icon = account.icon;
                    return (
                      <motion.button
                        key={account.id}
                        onClick={() => {
                          onConnectAccount?.(account, project.id);
                          setShowAddAccountDialog(false);
                        }}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        className="p-4 rounded-lg border transition-all duration-200"
                        style={{
                          borderColor: theme === 'light' ? 'rgba(212, 175, 55, 0.3)' : 'var(--border-primary)',
                          backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                          '--hover-bg': theme === 'light' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.1)',
                          '--hover-shadow': theme === 'light'
                            ? '0 0 20px rgba(212, 175, 55, 0.4), 0 0 40px rgba(212, 175, 55, 0.2)'
                            : '0 0 20px rgba(212, 175, 55, 0.3)',
                        } as any}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = theme === 'light' ? '#FFFFFF' : 'rgba(255, 255, 255, 0.1)';
                          e.currentTarget.style.boxShadow = theme === 'light'
                            ? '0 0 20px rgba(212, 175, 55, 0.4), 0 0 40px rgba(212, 175, 55, 0.2)'
                            : '0 0 20px rgba(212, 175, 55, 0.3)';
                          e.currentTarget.style.borderColor = 'rgb(212, 175, 55)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = theme === 'light' ? 'rgba(217, 207, 187, 0.2)' : 'rgba(255, 255, 255, 0.03)';
                          e.currentTarget.style.boxShadow = 'none';
                          e.currentTarget.style.borderColor = theme === 'light' ? 'rgba(212, 175, 55, 0.3)' : 'var(--border-primary)';
                        }}
                      >
                        <div className="flex flex-col items-center gap-2">
                          <Icon className="w-6 h-6" style={{ color: account.color }} />
                          <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                            {account.platform}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Connected Accounts in This Project */}
      <div>
        {/* Header section - keeps its original background */}
        <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
          }}
        >
          <h3 className="text-lg font-semibold" style={{ color: 'var(--text-heading)' }}>
            Comptes dans ce projet ({sortedProjectAccounts.length})
          </h3>
        </Card>

        {/* Content area - white background in light mode */}
        <Card
          className="p-6"
          style={{
            backgroundColor: theme === 'light' ? '#FFFFFF' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            borderTop: 'none',
            borderTopLeftRadius: 0,
            borderTopRightRadius: 0,
          }}
        >
          {sortedProjectAccounts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                Aucun compte dans ce projet. Cliquez sur "Add an account" pour en ajouter.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedProjectAccounts.map((account) => {
                // Get platform metadata for proper display name and icon
                const platformMeta = getPlatformMetadata(account.platform.toLowerCase() as any);
                const displayName = platformMeta?.displayName || account.platform;

                // Find matching account in availableSocialAccounts to get icon and color
                // Match by display name OR by lowercase platform name
                const matchingAccount = availableSocialAccounts.find(
                  a => a.platform.toLowerCase() === account.platform.toLowerCase() ||
                       a.platform === displayName
                );
                const Icon = platformMeta?.icon || matchingAccount?.icon;
                // Utiliser la couleur gold uniforme pour tous les logos (comme dans ConnectedAccountsPage)
                const GOLD_COLOR = '#D4AF37';
                const accountColor = GOLD_COLOR;

                return (
                  <motion.div
                    key={account.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center justify-between p-4 rounded-lg"
                    style={{
                      backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                      borderLeft: `4px solid ${project.color}`,
                    }}
                  >
                    <div className="flex items-center gap-4 flex-1">
                      <div
                        className="p-3 rounded-lg"
                        style={{
                          backgroundColor: 'var(--accent-primary-alpha)',
                          boxShadow: `0 0 15px ${accountColor}30`,
                        }}
                      >
                        {Icon && <Icon className="w-6 h-6" style={{ color: accountColor }} />}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                            {displayName}
                          </p>
                          {account.connected ? (
                            <Badge className="bg-gold/20 text-gold border-gold/30 text-xs">
                              Connecté
                            </Badge>
                          ) : (
                            <Badge className="bg-gray-500/20 text-gray-500 border-gray-500/30 text-xs">
                              Déconnecté
                            </Badge>
                          )}
                        </div>
                        {account.connected && account.username && (
                          <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
                            @{account.username}
                          </p>
                        )}
                        {/* Stats: Followers and Posts - Only show if connected */}
                        {account.connected && (
                          <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                            {account.followers_count !== undefined && account.followers_count !== null && (
                              <span>👥 {account.followers_count.toLocaleString()} abonnés</span>
                            )}
                            {account.posts_count !== undefined && account.posts_count !== null && (
                              <span>📝 {account.posts_count} posts</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {account.connected ? (
                        <>
                          {/* Refresh account data button - Only for connected accounts */}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              if (onRefreshAccount && matchingAccount) {
                                const accountToRefresh = {
                                  ...matchingAccount,
                                  dbId: account.id,
                                  username: account.username
                                };
                                await onRefreshAccount(accountToRefresh);
                                if (selectedProjectId) {
                                  await loadSelectedProject(selectedProjectId);
                                }
                              }
                            }}
                            className="hover:bg-gold/10 text-gold"
                            title="Actualiser les données du compte"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </Button>

                          {/* Disconnect button - Only for connected accounts */}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onDisconnectAccount(account.id, displayName, account.username)}
                            className="hover:bg-yellow-700/10 text-yellow-700 hover:text-yellow-600"
                            style={{ color: '#8B7355' }}
                            title="Déconnecter le compte (l'emplacement restera dans le projet)"
                          >
                            <XCircle className="w-4 h-4" />
                          </Button>
                        </>
                      ) : (
                        /* Connect button - Only for disconnected accounts */
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={async () => {
                            if (onConnectAccount && matchingAccount) {
                              // Pass the existing account ID to reconnect to the same slot
                              await onConnectAccount(matchingAccount, project.id, account.id);
                            }
                          }}
                          className="hover:bg-green-500/10 text-green-500 hover:text-green-400"
                          title="Reconnecter ce compte"
                        >
                          <Link className="w-4 h-4" />
                        </Button>
                      )}

                      {/* Remove from project button - Always visible */}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onRemoveAccount(project.id, account.id)}
                        className="hover:bg-red-500/10 text-red-400"
                        title="Retirer du projet (le compte sera également déconnecté)"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
