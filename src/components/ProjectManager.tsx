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
} from 'lucide-react';
import {
  getAllProjects,
  getProjectWithAccounts,
  createProject,
  updateProject,
  deleteProject,
  addAccountToProject,
  removeAccountFromProject,
} from '../api/projectsApi';
import { getAllConnectedAccounts } from '../api/socialConnectionsApi';
import { ProjectWithStats, ProjectWithAccounts, PROJECT_COLORS } from '../types/project';
import { SocialAccount } from '../types/social';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';

interface ProjectManagerProps {
  onProjectSelect?: (projectId: string | null) => void;
  selectedProjectId?: string | null;
}

export function ProjectManager({ onProjectSelect, selectedProjectId }: ProjectManagerProps = {}) {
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

    const result = await createProject({
      name: formName.trim(),
      description: formDescription.trim() || undefined,
      color: formColor,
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

    const result = await updateProject(editingProject.id, {
      name: formName.trim(),
      description: formDescription.trim() || undefined,
      color: formColor,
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
    if (isCurrentlyInProject) {
      const result = await removeAccountFromProject(projectId, accountId);
      if (!result.success) {
        alert(result.error || t('dashboard.project_manager.alerts.remove_account_error'));
        return;
      }
    } else {
      const result = await addAccountToProject(projectId, accountId);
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
  };

  const cancelEdit = () => {
    setEditingProject(null);
    resetForm();
  };

  if (loading) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      </Card>
    );
  }

  // If a project is selected, show detailed view
  if (selectedProject) {
    return (
      <ProjectDetailView
        project={selectedProject}
        allAccounts={allAccounts}
        onBack={() => onProjectSelect?.(null)}
        onRemoveAccount={handleRemoveAccountFromProject}
        onToggleAccount={handleToggleAccount}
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
                  <div className="flex gap-2 flex-wrap">
                    {PROJECT_COLORS.map((colorOption) => (
                      <button
                        key={colorOption.value}
                        onClick={() => setFormColor(colorOption.value)}
                        className={`w-8 h-8 rounded-full transition-all ${
                          formColor === colorOption.value
                            ? 'ring-2 ring-offset-2 ring-gold scale-110'
                            : 'hover:scale-105'
                        }`}
                        style={{ backgroundColor: colorOption.value }}
                        title={colorOption.name}
                      />
                    ))}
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

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card
        className="p-6 cursor-pointer transition-all hover:shadow-lg"
        style={{
          backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
          borderColor: 'var(--border-primary)',
          backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
        }}
        onClick={onClick}
      >
        <div className="flex flex-col gap-4">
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
  onBack: () => void;
  onRemoveAccount: (projectId: string, accountId: string) => void;
  onToggleAccount: (projectId: string, accountId: string, isInProject: boolean) => void;
  theme: string;
}

function ProjectDetailView({
  project,
  allAccounts,
  onBack,
  onRemoveAccount,
  onToggleAccount,
  theme
}: ProjectDetailViewProps) {
  const { t } = useTranslation();
  const [showAddAccountDialog, setShowAddAccountDialog] = useState(false);

  const projectAccountIds = project.accounts.map(acc => acc.id);
  const availableAccounts = allAccounts.filter(acc => !projectAccountIds.includes(acc.id));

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
          disabled={availableAccounts.length === 0}
        >
          <Plus className="w-4 h-4 mr-2" />
          Ajouter un compte
        </Button>
      </div>

      {/* Accounts in this project */}
      <Card
        className="p-6"
        style={{
          backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
          borderColor: 'var(--border-primary)',
          backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
        }}
      >
        <h3 className="text-lg font-semibold mb-4" style={{ color: 'var(--text-heading)' }}>
          Comptes connectés ({project.accounts.length})
        </h3>

        {project.accounts.length === 0 ? (
          <div className="text-center py-8">
            <p style={{ color: 'var(--text-secondary)' }}>
              Aucun compte dans ce projet. Cliquez sur "Ajouter un compte" pour commencer.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {project.accounts.map((account) => (
              <motion.div
                key={account.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center justify-between p-4 rounded-lg"
                style={{
                  backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="p-2 rounded-lg"
                    style={{ backgroundColor: 'var(--accent-primary-alpha)' }}
                  >
                    <span className="text-lg">{account.platform}</span>
                  </div>
                  <div>
                    <p className="font-medium" style={{ color: 'var(--text-primary)' }}>
                      {account.platform}
                    </p>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      @{account.username}
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemoveAccount(project.id, account.id)}
                  className="hover:bg-red-500/10 text-red-400"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </Card>

      {/* Add Account Dialog */}
      {showAddAccountDialog && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: theme === 'light' ? 'rgba(60, 42, 24, 0.6)' : 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={() => setShowAddAccountDialog(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
            className="rounded-xl p-6 max-w-md w-full"
            style={{
              backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
              borderColor: 'var(--border-primary)',
              border: '1px solid',
            }}
          >
            <h3 className="text-xl font-semibold mb-4" style={{ color: 'var(--text-heading)' }}>
              Ajouter un compte au projet
            </h3>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {availableAccounts.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>
                  Tous vos comptes sont déjà dans ce projet.
                </p>
              ) : (
                availableAccounts.map((account) => (
                  <div
                    key={account.id}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-gold/10 cursor-pointer"
                    onClick={() => {
                      onToggleAccount(project.id, account.id, false);
                      setShowAddAccountDialog(false);
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span style={{ color: 'var(--text-primary)' }}>{account.platform}</span>
                      <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                        @{account.username}
                      </span>
                    </div>
                    <Plus className="w-4 h-4" style={{ color: 'var(--accent-primary)' }} />
                  </div>
                ))
              )}
            </div>

            <Button
              onClick={() => setShowAddAccountDialog(false)}
              variant="outline"
              className="w-full mt-4"
            >
              Fermer
            </Button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
