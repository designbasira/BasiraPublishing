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

export function ProjectManager() {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [allAccounts, setAllAccounts] = useState<SocialAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectWithAccounts | null>(null);
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formColor, setFormColor] = useState('#D4AF37');

  useEffect(() => {
    loadData();
  }, []);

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

    await loadProjectDetails(projectId);
    await loadData();
  };

  const loadProjectDetails = async (projectId: string) => {
    const result = await getProjectWithAccounts(projectId);
    if (result.success && result.data) {
      // Update the expanded project state
      if (expandedProjectId === projectId) {
        setExpandedProjectId(projectId);
      }
    }
  };

  const handleExpandProject = async (projectId: string) => {
    if (expandedProjectId === projectId) {
      setExpandedProjectId(null);
    } else {
      setExpandedProjectId(projectId);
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
        <div className="space-y-3">
          {projects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              allAccounts={allAccounts}
              isExpanded={expandedProjectId === project.id}
              onExpand={() => handleExpandProject(project.id)}
              onEdit={() => startEdit(project)}
              onDelete={() => handleDeleteProject(project.id, project.name)}
              onToggleAccount={handleToggleAccount}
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

// ProjectCard component
interface ProjectCardProps {
  project: ProjectWithStats;
  allAccounts: SocialAccount[];
  isExpanded: boolean;
  onExpand: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onToggleAccount: (projectId: string, accountId: string, isInProject: boolean) => void;
}

function ProjectCard({
  project,
  allAccounts,
  isExpanded,
  onExpand,
  onEdit,
  onDelete,
  onToggleAccount,
}: ProjectCardProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [projectAccounts, setProjectAccounts] = useState<SocialAccount[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);

  useEffect(() => {
    if (isExpanded) {
      loadAccounts();
    }
  }, [isExpanded]);

  const loadAccounts = async () => {
    setLoadingAccounts(true);
    const result = await getProjectWithAccounts(project.id);
    if (result.success && result.data) {
      setProjectAccounts(result.data.accounts);
    }
    setLoadingAccounts(false);
  };

  return (
    <Card
      className="p-4 transition-all"
      style={{
        backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
        borderColor: 'var(--border-primary)',
        backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
      }}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3 flex-1" onClick={onExpand} role="button">
          <div
            className="w-4 h-4 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <div>
            <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
              {project.name}
            </h3>
            {project.description && (
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {project.description}
              </p>
            )}
          </div>
          <Badge className="bg-gold/20 text-gold border-gold/30">
            {t('dashboard.project_manager.accounts_count', { count: project.accounts_count })}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="hover:bg-gold/10"
          >
            <Edit className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onDelete}
            className="hover:bg-red-500/10 text-red-400"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          className="mt-4 pt-4"
          style={{ borderTop: '1px solid var(--border-primary)' }}
        >
          {loadingAccounts ? (
            <div className="text-center py-4">
              <div
                className="animate-spin rounded-full h-6 w-6 border-b-2 mx-auto"
                style={{ borderColor: 'var(--accent-primary)' }}
              ></div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm font-medium mb-3" style={{ color: 'var(--text-primary)' }}>
                {t('dashboard.project_manager.associated_accounts')}
              </p>
              {allAccounts.map((account) => {
                const isInProject = projectAccounts.some((pa) => pa.id === account.id);
                return (
                  <div
                    key={account.id}
                    className="flex items-center justify-between p-2 rounded-lg"
                    style={{
                      backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.3)' : 'rgba(255, 255, 255, 0.05)',
                    }}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
                        {account.platform}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        @{account.username}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant={isInProject ? 'outline' : 'default'}
                      className={
                        isInProject
                          ? 'border-red-500/30 hover:bg-red-500/10 text-red-400'
                          : 'gold-gradient hover:gold-glow'
                      }
                      onClick={() => onToggleAccount(project.id, account.id, isInProject)}
                    >
                      {isInProject ? t('dashboard.project_manager.remove_button') : t('dashboard.project_manager.add_button')}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}
    </Card>
  );
}
