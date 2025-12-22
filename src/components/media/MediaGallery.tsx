/**
 * MediaGallery - Composant de galerie médias
 *
 * Affiche les médias sous forme de grille avec:
 * - Vue grille/liste
 * - Filtrage par type
 * - Recherche
 * - Sélection multiple
 * - Actions contextuelles
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Grid,
  List,
  Search,
  Filter,
  Star,
  Trash2,
  Download,
  MoreVertical,
  Image as ImageIcon,
  Film,
  Folder,
  Check,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { MediaLibraryService, MediaFile, MediaFolder } from '../../services/media';

import { createModuleLogger } from '../../utils/logger';

const log = createModuleLogger('MediaGallery');

export interface MediaGalleryProps {
  projectId?: string;
  folderId?: string;
  onSelect?: (files: MediaFile[]) => void;
  selectionMode?: 'single' | 'multiple' | 'none';
  viewMode?: 'grid' | 'list';
  showFolders?: boolean;
  showActions?: boolean;
  className?: string;
}

export const MediaGallery: React.FC<MediaGalleryProps> = ({
  projectId,
  folderId,
  onSelect,
  selectionMode = 'none',
  viewMode: initialViewMode = 'grid',
  showFolders = true,
  showActions = true,
  className = '',
}) => {
  const { t } = useTranslation();

  // États
  const [files, setFiles] = useState<MediaFile[]>([]);
  const [folders, setFolders] = useState<MediaFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>(initialViewMode);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'image' | 'video'>('all');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [currentFolderId, setCurrentFolderId] = useState<string | undefined>(folderId);

  // Charger les données
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [filesData, foldersData] = await Promise.all([
        MediaLibraryService.searchFiles({
          projectId,
          folderId: currentFolderId,
          query: searchQuery || undefined,
          type: filterType !== 'all' ? filterType : undefined,
        }),
        showFolders ? MediaLibraryService.getFolders(projectId) : Promise.resolve([]),
      ]);

      setFiles(filesData);

      // Filtrer les dossiers pour le niveau actuel
      if (showFolders) {
        const currentFolders = foldersData.filter((f) =>
          currentFolderId ? f.parentId === currentFolderId : !f.parentId
        );
        setFolders(currentFolders);
      }
    } catch (error) {
      log.error('Error loading media:', error);
    } finally {
      setLoading(false);
    }
  }, [projectId, currentFolderId, searchQuery, filterType, showFolders]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Gestion de la sélection
  const toggleSelection = (id: string) => {
    if (selectionMode === 'none') return;

    setSelectedIds((prev) => {
      const newSet = new Set(prev);
      if (selectionMode === 'single') {
        if (newSet.has(id)) {
          newSet.clear();
        } else {
          newSet.clear();
          newSet.add(id);
        }
      } else {
        if (newSet.has(id)) {
          newSet.delete(id);
        } else {
          newSet.add(id);
        }
      }
      return newSet;
    });
  };

  // Notifier la sélection
  useEffect(() => {
    if (onSelect && selectionMode !== 'none') {
      const selectedFiles = files.filter((f) => selectedIds.has(f.id));
      onSelect(selectedFiles);
    }
  }, [selectedIds, files, onSelect, selectionMode]);

  // Actions
  const handleFavorite = async (file: MediaFile) => {
    await MediaLibraryService.toggleFavorite(file.id);
    loadData();
  };

  const handleDelete = async (file: MediaFile) => {
    if (window.confirm(`Supprimer "${file.name}" ?`)) {
      await MediaLibraryService.deleteFile(file.id);
      loadData();
    }
  };

  const handleDownload = (file: MediaFile) => {
    const a = document.createElement('a');
    a.href = file.url;
    a.download = file.originalName;
    a.click();
  };

  const navigateToFolder = (folder: MediaFolder) => {
    setCurrentFolderId(folder.id);
    setSelectedIds(new Set());
  };

  const navigateUp = () => {
    const parentFolder = folders.find((f) => f.id === currentFolderId);
    setCurrentFolderId(parentFolder?.parentId || undefined);
    setSelectedIds(new Set());
  };

  // Formatage
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Recherche */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher..."
            className="w-full pl-10 pr-4 py-2 border rounded-lg dark:bg-gray-800 dark:border-gray-700"
          />
        </div>

        {/* Filtres et actions */}
        <div className="flex items-center gap-2">
          {/* Filtre par type */}
          <div className="flex items-center border rounded-lg overflow-hidden dark:border-gray-700">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-2 text-sm ${
                filterType === 'all'
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              Tous
            </button>
            <button
              onClick={() => setFilterType('image')}
              className={`px-3 py-2 text-sm flex items-center gap-1 ${
                filterType === 'image'
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setFilterType('video')}
              className={`px-3 py-2 text-sm flex items-center gap-1 ${
                filterType === 'video'
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <Film className="w-4 h-4" />
            </button>
          </div>

          {/* Vue grille/liste */}
          <div className="flex items-center border rounded-lg overflow-hidden dark:border-gray-700">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 ${
                viewMode === 'grid'
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 ${
                viewMode === 'list'
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>

          {/* Rafraîchir */}
          <button
            onClick={loadData}
            disabled={loading}
            className="p-2 border rounded-lg hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-700"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Fil d'Ariane si dans un dossier */}
      {currentFolderId && (
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <button
            onClick={() => setCurrentFolderId(undefined)}
            className="hover:text-blue-500"
          >
            Racine
          </button>
          <span>/</span>
          <button onClick={navigateUp} className="hover:text-blue-500">
            ..
          </button>
        </div>
      )}

      {/* Contenu */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        </div>
      ) : files.length === 0 && folders.length === 0 ? (
        <div className="text-center py-12">
          <ImageIcon className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-500">Aucun média trouvé</p>
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="mt-2 text-blue-500 hover:underline"
            >
              Effacer la recherche
            </button>
          )}
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {/* Dossiers */}
          {folders.map((folder) => (
            <div
              key={folder.id}
              onClick={() => navigateToFolder(folder)}
              className="group cursor-pointer bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col items-center">
                <Folder className="w-12 h-12 text-yellow-500 mb-2" />
                <p className="font-medium text-center truncate w-full">{folder.name}</p>
                <p className="text-xs text-gray-500">{folder.filesCount} fichiers</p>
              </div>
            </div>
          ))}

          {/* Fichiers */}
          {files.map((file) => (
            <div
              key={file.id}
              onClick={() => toggleSelection(file.id)}
              className={`
                group relative bg-white dark:bg-gray-800 rounded-lg border overflow-hidden
                hover:shadow-lg transition-all cursor-pointer
                ${selectedIds.has(file.id) ? 'ring-2 ring-blue-500' : 'dark:border-gray-700'}
              `}
            >
              {/* Checkbox de sélection */}
              {selectionMode !== 'none' && (
                <div
                  className={`
                    absolute top-2 left-2 z-10 w-5 h-5 rounded border-2 flex items-center justify-center
                    ${selectedIds.has(file.id)
                      ? 'bg-blue-500 border-blue-500'
                      : 'bg-white/80 border-gray-300 opacity-0 group-hover:opacity-100'
                    }
                  `}
                >
                  {selectedIds.has(file.id) && <Check className="w-3 h-3 text-white" />}
                </div>
              )}

              {/* Favori */}
              {file.isFavorite && (
                <Star className="absolute top-2 right-2 w-4 h-4 text-yellow-500 fill-yellow-500" />
              )}

              {/* Preview */}
              <div className="aspect-square bg-gray-100 dark:bg-gray-700">
                {file.type === 'image' ? (
                  <img
                    src={file.thumbnailUrl || file.url}
                    alt={file.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : file.type === 'video' ? (
                  <div className="w-full h-full flex items-center justify-center">
                    {file.thumbnailUrl ? (
                      <img
                        src={file.thumbnailUrl}
                        alt={file.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <Film className="w-12 h-12 text-gray-400" />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center">
                        <Film className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-gray-400" />
                  </div>
                )}
              </div>

              {/* Infos */}
              <div className="p-2">
                <p className="text-sm font-medium truncate" title={file.name}>
                  {file.name}
                </p>
                <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
              </div>

              {/* Actions au hover */}
              {showActions && (
                <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFavorite(file);
                    }}
                    className="p-1 rounded bg-white/20 hover:bg-white/40"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        file.isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-white'
                      }`}
                    />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDownload(file);
                    }}
                    className="p-1 rounded bg-white/20 hover:bg-white/40"
                  >
                    <Download className="w-4 h-4 text-white" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(file);
                    }}
                    className="p-1 rounded bg-white/20 hover:bg-red-500/80"
                  >
                    <Trash2 className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Vue liste */
        <div className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                {selectionMode !== 'none' && <th className="w-10 p-3"></th>}
                <th className="text-left p-3 text-sm font-medium text-gray-500">Nom</th>
                <th className="text-left p-3 text-sm font-medium text-gray-500 hidden sm:table-cell">Type</th>
                <th className="text-left p-3 text-sm font-medium text-gray-500 hidden md:table-cell">Taille</th>
                <th className="text-left p-3 text-sm font-medium text-gray-500 hidden lg:table-cell">Date</th>
                {showActions && <th className="w-20 p-3"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {/* Dossiers */}
              {folders.map((folder) => (
                <tr
                  key={folder.id}
                  onClick={() => navigateToFolder(folder)}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                >
                  {selectionMode !== 'none' && <td className="p-3"></td>}
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <Folder className="w-8 h-8 text-yellow-500" />
                      <div>
                        <p className="font-medium">{folder.name}</p>
                        <p className="text-xs text-gray-500">{folder.filesCount} fichiers</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-sm text-gray-500 hidden sm:table-cell">Dossier</td>
                  <td className="p-3 text-sm text-gray-500 hidden md:table-cell">-</td>
                  <td className="p-3 text-sm text-gray-500 hidden lg:table-cell">
                    {formatDate(folder.createdAt)}
                  </td>
                  {showActions && <td className="p-3"></td>}
                </tr>
              ))}

              {/* Fichiers */}
              {files.map((file) => (
                <tr
                  key={file.id}
                  onClick={() => toggleSelection(file.id)}
                  className={`
                    hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer
                    ${selectedIds.has(file.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''}
                  `}
                >
                  {selectionMode !== 'none' && (
                    <td className="p-3">
                      <div
                        className={`
                          w-5 h-5 rounded border-2 flex items-center justify-center
                          ${selectedIds.has(file.id)
                            ? 'bg-blue-500 border-blue-500'
                            : 'border-gray-300'
                          }
                        `}
                      >
                        {selectedIds.has(file.id) && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </td>
                  )}
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded overflow-hidden bg-gray-100 dark:bg-gray-700 flex-shrink-0">
                        {file.thumbnailUrl || file.type === 'image' ? (
                          <img
                            src={file.thumbnailUrl || file.url}
                            alt={file.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            {file.type === 'video' ? (
                              <Film className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ImageIcon className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium truncate">{file.name}</p>
                        {file.width && file.height && (
                          <p className="text-xs text-gray-500">
                            {file.width} x {file.height}
                          </p>
                        )}
                      </div>
                      {file.isFavorite && (
                        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500 flex-shrink-0" />
                      )}
                    </div>
                  </td>
                  <td className="p-3 text-sm text-gray-500 capitalize hidden sm:table-cell">
                    {file.type}
                  </td>
                  <td className="p-3 text-sm text-gray-500 hidden md:table-cell">
                    {formatSize(file.size)}
                  </td>
                  <td className="p-3 text-sm text-gray-500 hidden lg:table-cell">
                    {formatDate(file.createdAt)}
                  </td>
                  {showActions && (
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleFavorite(file);
                          }}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              file.isFavorite ? 'text-yellow-500 fill-yellow-500' : 'text-gray-400'
                            }`}
                          />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDownload(file);
                          }}
                          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded"
                        >
                          <Download className="w-4 h-4 text-gray-400" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(file);
                          }}
                          className="p-1 hover:bg-red-100 dark:hover:bg-red-900/20 rounded"
                        >
                          <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                        </button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MediaGallery;
