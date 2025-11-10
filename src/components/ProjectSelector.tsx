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
    <div className={`relative ${className}`}>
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
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Menu */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full mt-2 left-0 right-0 bg-background border border-gold/20 rounded-lg shadow-xl z-20 overflow-hidden"
            >
              {/* Option "Tous les projets" */}
              {showAllOption && (
                <button
                  onClick={() => handleSelect(null)}
                  className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-accent/10 transition-colors ${
                    !selectedProjectId ? 'bg-accent/20' : ''
                  }`}
                >
                  <Layers className="w-4 h-4 text-gold" />
                  <span className="text-sm font-medium">{allOptionLabel}</span>
                </button>
              )}

              {/* Séparateur */}
              {showAllOption && projects.length > 0 && (
                <div className="h-px bg-border" />
              )}

              {/* Liste des projets */}
              <div className="max-h-64 overflow-y-auto">
                {projects.map((project) => (
                  <button
                    key={project.id}
                    onClick={() => handleSelect(project.id)}
                    className={`w-full flex items-center justify-between gap-3 px-4 py-3 hover:bg-accent/10 transition-colors ${
                      selectedProjectId === project.id ? 'bg-accent/20' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: project.color }}
                      />
                      <span className="text-sm font-medium">{project.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">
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
