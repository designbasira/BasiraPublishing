/**
 * ProjectManager - Gestion complète des projets
 *
 * @description Composant pour créer, éditer, supprimer des projets et gérer leurs comptes
 * Utilisé dans la page ConnectedAccountsPage
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
} from 'lucide-react';
import {
  getAllProjects,
  getProjectWithAccounts,
  createProject,
  updateProject,
  deleteProject,
  addAccountToProject,
  removeAccountFromProject,
  uploadProjectImage,
} from '../api/projectsApi';
import { getAllConnectedAccounts } from '../api/socialConnectionsApi';
import { ProjectWithStats, ProjectWithAccounts, PROJECT_COLORS } from '../types/project';
import { SocialAccount } from '../types/social';
import { useTranslation } from 'react-i18next';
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
  onConnectAccount?: (account: SocialAccountFromParent, projectId?: string) => Promise<void>;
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
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [allAccounts, setAllAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectWithAccounts | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectWithAccounts | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formColor, setFormColor] = useState('#D4AF37');
  const [formImage, setFormImage] = useState<File | null>(null);
  const [formImagePreview, setFormImagePreview] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  // Load selected project when selectedProjectId changes
  useEffect(() => {
    if (selectedProjectId) {
      loadSelectedProject(selectedProjectId);
    } else {
      setSelectedProject(null);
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
    if (!formName.trim()) {
      alert(t('dashboard.project_manager.alerts.name_required'));
      return;
    }

    let coverImageUrl: string | undefined = undefined;

    // Upload image if one is selected
    if (formImage) {
      const uploadResult = await uploadProjectImage(formImage);
      if (uploadResult.success && uploadResult.data) {
        coverImageUrl = uploadResult.data;
      } else {
        alert(uploadResult.error || 'Failed to upload image');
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
      accountIdType: typeof accountId,
      accountIdLength: accountId?.length,
    });

    if (isCurrentlyInProject) {
      const result = await removeAccountFromProject(projectId, accountId);
      if (!result.success) {
        alert(result.error || t('dashboard.project_manager.alerts.remove_account_error'));
        return;
      }
    } else {
      console.log('[ProjectManager] Adding account to project...', {
        projectId,
        accountId,
      });
      const result = await addAccountToProject(projectId, accountId);
      console.log('[ProjectManager] Add account result:', result);
      if (!result.success) {
        alert(result.error || t('dashboard.project_manager.alerts.add_account_error'));
        return;
      }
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
    if (onProjectSelect) {
      onProjectSelect(projectId);
    }
  };

  const handleRemoveAccountFromProject = async (projectId: string, accountId: string) => {
    const result = await removeAccountFromProject(projectId, accountId);
    if (result.success) {
      await loadSelectedProject(projectId);
      await loadData();
    } else {
      alert(result.error || t('dashboard.project_manager.alerts.remove_account_error'));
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

  // If a project is selected, show detailed view
  if (selectedProject) {
    return (
      <ProjectDetailView
        project={selectedProject}
        allAccounts={allAccounts}
        availableSocialAccounts={availableSocialAccounts}
        onBack={() => onProjectSelect?.(null)}
        onRemoveAccount={handleRemoveAccountFromProject}
        onToggleAccount={handleToggleAccount}
        onConnectAccount={onConnectAccount}
        onRefreshAccount={onRefreshAccount}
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
                    onClick={editingProject ? handleUpdateProject : handleCreateProject}
                    className="flex-1 gold-gradient hover:gold-glow"
                  >
                    <Check className="w-4 h-4 mr-2" />
                    {editingProject ? t('dashboard.project_manager.dialog.save_button') : t('dashboard.project_manager.dialog.create_button')}
                  </Button>
                  <Button
                    onClick={() => {
                      setShowCreateDialog(false);
                      cancelEdit();
                    }}
                    variant="outline"
                    className="border-red-500/30 hover:bg-red-500/10 text-red-400"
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
            <div className="text-xs text-gray-400">No cover image</div>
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
              <Button
                variant="ghost"
                size="sm"
                onClick={onEdit}
                className="hover:bg-gold/10 h-8 w-8 p-0"
              >
                <Edit className="w-4 h-4" />
              </Button>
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
  onToggleAccount: (projectId: string, accountId: string, isInProject: boolean) => void;
  onConnectAccount?: (account: SocialAccountFromParent, projectId?: string) => Promise<void>;
  onRefreshAccount?: (account: SocialAccountFromParent) => Promise<void>;
  theme: string;
}

function ProjectDetailView({
  project,
  allAccounts,
  availableSocialAccounts,
  onBack,
  onRemoveAccount,
  onToggleAccount,
  onConnectAccount,
  onRefreshAccount,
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

            <p className="mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>
              {t('dashboard.project_manager.add_account_dialog.description')}
            </p>

            {/* Connected accounts available to add */}
            {connectedAccountsNotInProject.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium mb-3" style={{ color: 'var(--text-primary)' }}>
                  {t('dashboard.project_manager.add_account_dialog.your_connected_accounts', { count: connectedAccountsNotInProject.length })}
                </h4>
                <div className="space-y-2">
                  {connectedAccountsNotInProject
                    .filter(acc => !hiddenAccountIds.has(acc.dbId || ''))
                    .map((account) => {
                      const Icon = account.icon;
                      return (
                        <div
                          key={`${account.platform}-${account.dbId}`}
                          className="flex items-center justify-between p-3 rounded-lg transition-all"
                          style={{
                            backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                          }}
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg" style={{ backgroundColor: `${account.color}20` }}>
                              <Icon className="w-5 h-5" style={{ color: account.color }} />
                            </div>
                            <div>
                              <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                                {account.platform}
                              </p>
                              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                                @{account.username}
                              </p>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              className="gold-gradient"
                              onClick={() => {
                                console.log('[Add Button] Clicked! Account data:', {
                                  platform: account.platform,
                                  dbId: account.dbId,
                                  dbIdType: typeof account.dbId,
                                  username: account.username,
                                  connected: account.connected,
                                });

                                if (!account.dbId) {
                                  alert(t('dashboard.project_manager.alerts.account_no_dbid', { platform: account.platform }));
                                  return;
                                }

                                onToggleAccount(project.id, account.dbId, false);
                                setShowAddAccountDialog(false);
                              }}
                              title={t('dashboard.project_manager.add_account_dialog.add_tooltip')}
                            >
                              <Plus className="w-4 h-4 mr-1" />
                              {t('dashboard.project_manager.add_account_dialog.add_button')}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="hover:bg-orange-500/10 text-orange-400"
                              onClick={async () => {
                                if (confirm(t('dashboard.project_manager.add_account_dialog.confirm_disconnect', { platform: account.platform }))) {
                                  // TODO: Call disconnect API function
                                  alert(t('dashboard.project_manager.alerts.disconnect_not_implemented'));
                                }
                              }}
                              title={t('dashboard.project_manager.add_account_dialog.disconnect_tooltip')}
                            >
                              <XCircle className="w-4 h-4 mr-1" />
                              {t('dashboard.project_manager.add_account_dialog.disconnect_button')}
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="hover:bg-red-500/10 text-red-400"
                              onClick={() => {
                                // Hide from visible list only (cosmetic removal)
                                setHiddenAccountIds(prev => new Set([...prev, account.dbId || '']));
                              }}
                              title={t('dashboard.project_manager.add_account_dialog.remove_tooltip')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* All platforms to connect */}
            <div>
              <h4 className="font-medium mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('dashboard.project_manager.add_account_dialog.connect_new_account')}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[40vh] overflow-y-auto pr-2">
                {availableSocialAccounts
                  .filter(acc => !acc.connected) // Only show platforms NOT yet connected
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
      <Card
        className="p-6"
        style={{
          backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
          borderColor: 'var(--border-primary)',
          backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
        }}
      >
        <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-heading)' }}>
          Comptes dans ce projet ({sortedProjectAccounts.length})
        </h3>

        {sortedProjectAccounts.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
              Aucun compte dans ce projet. Cliquez sur "Add an account" pour en ajouter.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {sortedProjectAccounts.map((account) => {
              // Find matching account in availableSocialAccounts to get icon and color
              const matchingAccount = availableSocialAccounts.find(
                a => a.platform.toLowerCase() === account.platform.toLowerCase()
              );
              const Icon = matchingAccount?.icon;
              const accountColor = matchingAccount?.color || project.color;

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
                          {account.platform}
                        </p>
                        <Badge className="bg-gold/20 text-gold border-gold/30 text-xs">
                          Connecté
                        </Badge>
                      </div>
                      {account.username && (
                        <p className="text-sm mb-1" style={{ color: 'var(--text-secondary)' }}>
                          @{account.username}
                        </p>
                      )}
                      {/* Stats: Followers and Posts */}
                      <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-secondary)' }}>
                        {account.followers_count !== undefined && account.followers_count !== null && (
                          <span>👥 {account.followers_count.toLocaleString()} abonnés</span>
                        )}
                        {account.posts_count !== undefined && account.posts_count !== null && (
                          <span>📝 {account.posts_count} posts</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Remove from project button */}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onRemoveAccount(project.id, account.id)}
                      className="hover:bg-red-500/10 text-red-400"
                      title="Retirer du projet"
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
  );
}
