/**
 * ProjectSelector - Menu déroulant pour sélectionner un projet
 *
 * @description Composant réutilisable pour sélectionner un projet
 * Utilisé dans Dashboard (filtrer stats) et CreatePost (publier sur un projet)
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, FolderOpen, Layers } from 'lucide-react';
import { getAllProjects } from '../api/projectsApi';
import { ProjectWithStats } from '../types/project';
import { useTheme } from '../contexts/ThemeContext';

interface ProjectSelectorProps {
  /** Projet actuellement sélectionné */
  selectedProjectId: string | null;
  /** Callback appelé lors de la sélection */
  onSelectProject: (projectId: string | null) => void;
  /** Afficher l'option "Tous les projets" */
  showAllOption?: boolean;
  /** Texte de l'option "Tous" */
  allOptionLabel?: string;
  /** Classe CSS personnalisée */
  className?: string;
}

export function ProjectSelector({
  selectedProjectId,
  onSelectProject,
  showAllOption = true,
  allOptionLabel = 'Tous les projets',
  className = '',
}: ProjectSelectorProps) {
  const { theme } = useTheme();
  const [projects, setProjects] = useState<ProjectWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setLoading(true);
    const result = await getAllProjects();
    if (result.success && result.data) {
      setProjects(result.data);
    }
    setLoading(false);
  };

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const handleSelect = (projectId: string | null) => {
    onSelectProject(projectId);
    setIsOpen(false);
  };

  if (loading) {
    return (
      <div className={`flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-lg ${className}`}>
        <Layers className="w-4 h-4 text-gold animate-pulse" />
        <span className="text-sm text-muted-foreground">Chargement...</span>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className={`flex items-center gap-2 px-4 py-2 bg-accent/10 rounded-lg ${className}`}>
        <FolderOpen className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Aucun projet</span>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`} style={{ zIndex: isOpen ? 9999 : 50 }}>
      {/* Bouton selector */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-accent/10 hover:bg-accent/20 border border-gold/20 hover:border-gold/40 rounded-lg transition-all duration-200"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: selectedProject?.color || '#D4AF37' }}
          />
          <span className="text-sm font-medium">
            {selectedProject?.name || allOptionLabel}
          </span>
          {selectedProject && (
            <span className="text-xs text-muted-foreground">
              ({selectedProject.accounts_count} {selectedProject.accounts_count > 1 ? 'comptes' : 'compte'})
            </span>
          )}
        </div>
        <ChevronDown
          className={`w-4 h-4 text-gold transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown menu */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0"
              style={{ zIndex: 9998 }}
              onClick={() => setIsOpen(false)}
            />

            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full mt-2 left-0 right-0 rounded-lg shadow-xl overflow-hidden"
              style={{
                backgroundColor: theme === 'light' ? '#FFFFFF' : '#1a1a1a',
                border: '1px solid',
                borderColor: theme === 'light' ? 'rgba(212, 175, 55, 0.3)' : 'rgba(212, 175, 55, 0.2)',
                boxShadow: theme === 'light'
                  ? '0 10px 40px rgba(0, 0, 0, 0.15)'
                  : '0 10px 40px rgba(0, 0, 0, 0.4)',
                zIndex: 9999,
              }}
            >
              {/* Option "Tous les projets" */}
              {showAllOption && (
                <button
                  onClick={() => handleSelect(null)}
                  className="w-full flex items-center gap-3 px-4 py-3 transition-colors"
                  style={{
                    backgroundColor: !selectedProjectId
                      ? (theme === 'light' ? 'rgba(212, 175, 55, 0.15)' : 'rgba(212, 175, 55, 0.2)')
                      : 'transparent',
                    color: theme === 'light' ? '#1a1a1a' : '#ffffff',
                  }}
                  onMouseEnter={(e) => {
                    if (selectedProjectId) {
                      e.currentTarget.style.backgroundColor = theme === 'light'
                        ? 'rgba(212, 175, 55, 0.1)'
                        : 'rgba(212, 175, 55, 0.1)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedProjectId) {
                      e.currentTarget.style.backgroundColor = 'transparent';
                    }
                  }}
                >
                  <Layers className="w-4 h-4 text-gold" />
                  <span className="text-sm font-medium">{allOptionLabel}</span>
                </button>
              )}

              {/* Séparateur */}
              {showAllOption && projects.length > 0 && (
                <div
                  className="h-px"
                  style={{
                    backgroundColor: theme === 'light'
                      ? 'rgba(0, 0, 0, 0.1)'
                      : 'rgba(255, 255, 255, 0.1)'
                  }}
                />
              )}

              {/* Liste des projets */}
              <div className="max-h-64 overflow-y-auto">
                {projects.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => handleSelect(project.id)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3 transition-colors"
                    style={{
                      backgroundColor: selectedProjectId === project.id
                        ? (theme === 'light' ? 'rgba(212, 175, 55, 0.15)' : 'rgba(212, 175, 55, 0.2)')
                        : 'transparent',
                      color: theme === 'light' ? '#1a1a1a' : '#ffffff',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedProjectId !== project.id) {
                        e.currentTarget.style.backgroundColor = theme === 'light'
                          ? 'rgba(212, 175, 55, 0.1)'
                          : 'rgba(212, 175, 55, 0.1)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedProjectId !== project.id) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                      }
                    }}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      <span className="text-sm font-medium">{project.name}</span>
                    </div>
                    <span
                      className="text-xs"
                      style={{ color: theme === 'light' ? '#666666' : '#999999' }}
                    >
                      {project.accounts_count} {project.accounts_count > 1 ? 'comptes' : 'compte'}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
