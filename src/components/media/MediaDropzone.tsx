/**
 * MediaDropzone - Composant de drag & drop pour les médias
 *
 * MEDIA-004: Drag & drop pour les médias
 *
 * Ce composant permet:
 * - Drag & drop de fichiers depuis le système
 * - Sélection multiple via le sélecteur de fichiers
 * - Preview des fichiers avant upload
 * - Barre de progression
 * - Validation des types de fichiers
 */

import React, { useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Upload,
  X,
  Image as ImageIcon,
  Film,
  FileText,
  Music,
  AlertCircle,
  CheckCircle,
  Loader2,
} from 'lucide-react';

export interface FileWithPreview {
  file: File;
  id: string;
  preview?: string;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

export interface MediaDropzoneProps {
  onFilesSelected?: (files: File[]) => void;
  onUpload?: (files: File[]) => Promise<void>;
  accept?: string[];
  maxFiles?: number;
  maxSize?: number; // en bytes
  multiple?: boolean;
  disabled?: boolean;
  className?: string;
  showPreviews?: boolean;
  autoUpload?: boolean;
  children?: React.ReactNode;
}

const DEFAULT_ACCEPT = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'video/mp4',
  'video/webm',
  'video/quicktime',
];

export const MediaDropzone: React.FC<MediaDropzoneProps> = ({
  onFilesSelected,
  onUpload,
  accept = DEFAULT_ACCEPT,
  maxFiles = 10,
  maxSize = 100 * 1024 * 1024, // 100MB
  multiple = true,
  disabled = false,
  className = '',
  showPreviews = true,
  autoUpload = false,
  children,
}) => {
  const { t } = useTranslation();
  const [isDragOver, setIsDragOver] = useState(false);
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Génère un ID unique pour chaque fichier
  const generateId = () => `${Date.now()}_${Math.random().toString(36).substring(7)}`;

  // Obtient l'icône selon le type de fichier
  const getFileIcon = (mimeType: string) => {
    if (mimeType.startsWith('image/')) return ImageIcon;
    if (mimeType.startsWith('video/')) return Film;
    if (mimeType.startsWith('audio/')) return Music;
    return FileText;
  };

  // Formate la taille du fichier
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  };

  // Valide un fichier
  const validateFile = (file: File): string | null => {
    if (!accept.includes(file.type)) {
      return `Type de fichier non supporté: ${file.type}`;
    }
    if (file.size > maxSize) {
      return `Fichier trop volumineux: ${formatSize(file.size)} (max: ${formatSize(maxSize)})`;
    }
    return null;
  };

  // Traite les fichiers sélectionnés
  const processFiles = useCallback(
    async (selectedFiles: FileList | File[]) => {
      const fileArray = Array.from(selectedFiles);

      // Limiter le nombre de fichiers
      const filesToAdd = fileArray.slice(0, maxFiles - files.length);

      const newFiles: FileWithPreview[] = [];

      for (const file of filesToAdd) {
        const error = validateFile(file);
        const id = generateId();

        // Générer la preview pour les images
        let preview: string | undefined;
        if (file.type.startsWith('image/')) {
          preview = URL.createObjectURL(file);
        }

        newFiles.push({
          file,
          id,
          preview,
          status: error ? 'error' : 'pending',
          progress: 0,
          error: error || undefined,
        });
      }

      setFiles((prev) => [...prev, ...newFiles]);

      // Notifier les fichiers valides
      const validFiles = newFiles
        .filter((f) => f.status !== 'error')
        .map((f) => f.file);

      if (validFiles.length > 0 && onFilesSelected) {
        onFilesSelected(validFiles);
      }

      // Auto-upload si activé
      if (autoUpload && validFiles.length > 0 && onUpload) {
        handleUpload(validFiles);
      }
    },
    [files.length, maxFiles, onFilesSelected, autoUpload, onUpload]
  );

  // Gestion du drop
  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      if (disabled) return;

      const { files: droppedFiles } = e.dataTransfer;
      if (droppedFiles && droppedFiles.length > 0) {
        processFiles(droppedFiles);
      }
    },
    [disabled, processFiles]
  );

  // Gestion du drag over
  const handleDragOver = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      if (!disabled) {
        setIsDragOver(true);
      }
    },
    [disabled]
  );

  // Gestion du drag leave
  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  // Gestion du click pour ouvrir le sélecteur
  const handleClick = () => {
    if (!disabled && inputRef.current) {
      inputRef.current.click();
    }
  };

  // Gestion de la sélection de fichiers
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { files: selectedFiles } = e.target;
    if (selectedFiles && selectedFiles.length > 0) {
      processFiles(selectedFiles);
    }
    // Reset input pour permettre de sélectionner le même fichier
    e.target.value = '';
  };

  // Supprime un fichier de la liste
  const removeFile = (id: string) => {
    setFiles((prev) => {
      const fileToRemove = prev.find((f) => f.id === id);
      if (fileToRemove?.preview) {
        URL.revokeObjectURL(fileToRemove.preview);
      }
      return prev.filter((f) => f.id !== id);
    });
  };

  // Upload des fichiers
  const handleUpload = async (filesToUpload?: File[]) => {
    if (!onUpload) return;

    const uploadFiles = filesToUpload || files.filter((f) => f.status === 'pending').map((f) => f.file);

    if (uploadFiles.length === 0) return;

    setIsUploading(true);

    // Mettre à jour le statut des fichiers
    setFiles((prev) =>
      prev.map((f) => {
        if (uploadFiles.includes(f.file) && f.status === 'pending') {
          return { ...f, status: 'uploading' as const, progress: 0 };
        }
        return f;
      })
    );

    try {
      await onUpload(uploadFiles);

      // Marquer comme succès
      setFiles((prev) =>
        prev.map((f) => {
          if (uploadFiles.includes(f.file) && f.status === 'uploading') {
            return { ...f, status: 'success' as const, progress: 100 };
          }
          return f;
        })
      );
    } catch (error) {
      // Marquer comme erreur
      setFiles((prev) =>
        prev.map((f) => {
          if (uploadFiles.includes(f.file) && f.status === 'uploading') {
            return {
              ...f,
              status: 'error' as const,
              error: error instanceof Error ? error.message : 'Erreur lors de l\'upload',
            };
          }
          return f;
        })
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Nettoie tous les fichiers
  const clearAll = () => {
    files.forEach((f) => {
      if (f.preview) {
        URL.revokeObjectURL(f.preview);
      }
    });
    setFiles([]);
  };

  // Compte les fichiers par statut
  const pendingCount = files.filter((f) => f.status === 'pending').length;
  const successCount = files.filter((f) => f.status === 'success').length;
  const errorCount = files.filter((f) => f.status === 'error').length;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Zone de drop */}
      <div
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={`
          relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer
          transition-all duration-200
          ${isDragOver
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
            : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept.join(',')}
          multiple={multiple}
          onChange={handleInputChange}
          className="hidden"
          disabled={disabled}
        />

        {children || (
          <>
            <Upload
              className={`w-12 h-12 mx-auto mb-4 ${
                isDragOver ? 'text-blue-500' : 'text-gray-400'
              }`}
            />
            <p className="text-lg font-medium text-gray-700 dark:text-gray-300">
              {isDragOver
                ? 'Déposez les fichiers ici'
                : 'Glissez-déposez vos fichiers ici'}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              ou cliquez pour sélectionner des fichiers
            </p>
            <p className="mt-2 text-xs text-gray-400">
              {multiple
                ? `Maximum ${maxFiles} fichiers, ${formatSize(maxSize)} chacun`
                : `Maximum ${formatSize(maxSize)}`}
            </p>
          </>
        )}
      </div>

      {/* Liste des fichiers */}
      {showPreviews && files.length > 0 && (
        <div className="space-y-2">
          {/* Actions globales */}
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              {files.length} fichier(s)
              {successCount > 0 && (
                <span className="text-green-500 ml-2">({successCount} uploadé(s))</span>
              )}
              {errorCount > 0 && (
                <span className="text-red-500 ml-2">({errorCount} erreur(s))</span>
              )}
            </div>
            <div className="flex gap-2">
              {pendingCount > 0 && onUpload && (
                <button
                  onClick={() => handleUpload()}
                  disabled={isUploading}
                  className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
                >
                  {isUploading ? (
                    <span className="flex items-center gap-1">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Upload en cours...
                    </span>
                  ) : (
                    `Uploader (${pendingCount})`
                  )}
                </button>
              )}
              <button
                onClick={clearAll}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 dark:text-gray-400"
              >
                Tout effacer
              </button>
            </div>
          </div>

          {/* Liste des fichiers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {files.map((fileItem) => {
              const FileIcon = getFileIcon(fileItem.file.type);

              return (
                <div
                  key={fileItem.id}
                  className={`
                    relative flex items-center gap-3 p-3 rounded-lg border
                    ${fileItem.status === 'error'
                      ? 'border-red-300 bg-red-50 dark:bg-red-900/20'
                      : fileItem.status === 'success'
                      ? 'border-green-300 bg-green-50 dark:bg-green-900/20'
                      : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800'
                    }
                  `}
                >
                  {/* Preview ou icône */}
                  <div className="flex-shrink-0 w-12 h-12 rounded overflow-hidden bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
                    {fileItem.preview ? (
                      <img
                        src={fileItem.preview}
                        alt={fileItem.file.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <FileIcon className="w-6 h-6 text-gray-400" />
                    )}
                  </div>

                  {/* Infos du fichier */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                      {fileItem.file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatSize(fileItem.file.size)}
                    </p>
                    {fileItem.error && (
                      <p className="text-xs text-red-500 mt-1">{fileItem.error}</p>
                    )}

                    {/* Barre de progression */}
                    {fileItem.status === 'uploading' && (
                      <div className="mt-1 h-1 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-500 transition-all duration-300"
                          style={{ width: `${fileItem.progress}%` }}
                        />
                      </div>
                    )}
                  </div>

                  {/* Statut et actions */}
                  <div className="flex-shrink-0 flex items-center gap-2">
                    {fileItem.status === 'uploading' && (
                      <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                    )}
                    {fileItem.status === 'success' && (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    )}
                    {fileItem.status === 'error' && (
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    )}
                    <button
                      onClick={() => removeFile(fileItem.id)}
                      className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                    >
                      <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default MediaDropzone;
