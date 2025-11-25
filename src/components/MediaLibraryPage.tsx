/**
 * MediaLibraryPage - Page de gestion de la bibliothèque média
 *
 * @description Permet de visualiser, uploader, renommer et supprimer des médias
 * @responsibility Gestion UI de la bibliothèque média avec support projet
 */

import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useState, useEffect, useRef } from "react";
import { Image, Video, Grid3x3, List, Upload, Search, Play, Trash2, Edit2, Loader2, X, Check } from "lucide-react";
import { MediaService, MediaFile } from "../services/MediaService";
import { useTranslation } from "react-i18next";
import { useTheme } from "../contexts/ThemeContext";
import { ProjectSelector } from "./ProjectSelector";
import { createModuleLogger } from "../utils/logger";

const log = createModuleLogger('MediaLibraryPage');

export function MediaLibraryPage() {
  const { t } = useTranslation();
  const { theme } = useTheme();

  // Projet sélectionné
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [filteredItems, setFilteredItems] = useState<MediaFile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<MediaFile | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [totalSize, setTotalSize] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaService = new MediaService();

  // Recharger les médias quand le projet change
  useEffect(() => {
    loadMediaFiles();
  }, [selectedProjectId]);

  useEffect(() => {
    filterAndSearchMedia();
  }, [filter, searchQuery, mediaFiles]);

  async function loadMediaFiles() {
    setLoading(true);
    try {
      log.info('Loading media files', { projectId: selectedProjectId });
      const files = await mediaService.getAllMedia(selectedProjectId);
      setMediaFiles(files);
      const size = await mediaService.getTotalSize(selectedProjectId);
      setTotalSize(size);
    } catch (err) {
      log.error('Error loading media files', err);
    } finally {
      setLoading(false);
    }
  }

  function filterAndSearchMedia() {
    let filtered = mediaFiles;

    // Filter by type
    if (filter !== 'all') {
      filtered = filtered.filter(item => item.type === filter);
    }

    // Search
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(item =>
        item.name.toLowerCase().includes(query)
      );
    }

    setFilteredItems(filtered);
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress(0);

    try {
      log.info('Uploading files', { count: files.length, projectId: selectedProjectId });
      for (const file of Array.from(files)) {
        await mediaService.uploadFile(file, (progress) => {
          setUploadProgress(progress.percentage);
        }, selectedProjectId);
      }

      await loadMediaFiles();
      alert(t('dashboard.pages.media_library.alerts.upload_success', { count: files.length }));
    } catch (err) {
      log.error('Error uploading files', err);
      alert(t('dashboard.pages.media_library.alerts.upload_error'));
    } finally {
      setUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  async function handleDelete(id: string) {
    if (!confirm(t('dashboard.pages.media_library.alerts.confirm_delete'))) {
      return;
    }

    try {
      log.info('Deleting media file', { fileId: id });
      const success = await mediaService.deleteFile(id);
      if (success) {
        await loadMediaFiles();
        alert(t('dashboard.pages.media_library.alerts.delete_success'));
      } else {
        alert(t('dashboard.pages.media_library.alerts.delete_error'));
      }
    } catch (err) {
      log.error('Error deleting file', err);
      alert(t('dashboard.pages.media_library.alerts.delete_error'));
    }
  }

  async function handleRename(id: string) {
    if (!newName.trim()) {
      alert(t('dashboard.pages.media_library.alerts.enter_name'));
      return;
    }

    try {
      log.info('Renaming media file', { fileId: id, newName: newName.trim() });
      const success = await mediaService.renameFile(id, newName.trim());
      if (success) {
        await loadMediaFiles();
        setEditingId(null);
        setNewName('');
        alert(t('dashboard.pages.media_library.alerts.rename_success'));
      } else {
        alert(t('dashboard.pages.media_library.alerts.rename_error'));
      }
    } catch (err) {
      log.error('Error renaming file', err);
      alert(t('dashboard.pages.media_library.alerts.rename_error'));
    }
  }

  function startEdit(file: MediaFile) {
    setEditingId(file.id);
    setNewName(file.name.replace(/\.[^/.]+$/, '')); // Remove extension
  }

  function cancelEdit() {
    setEditingId(null);
    setNewName('');
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8"
      >
        <div>
          <h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--text-heading)' }}>
            {t('dashboard.pages.media_library.title')}
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-secondary)' }}>
            {t('dashboard.pages.media_library.file_count', { count: mediaFiles.length, size: mediaService.formatSize(totalSize) })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            className="gold-gradient hover:gold-glow w-full sm:w-auto"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {uploadProgress}%
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                {t('dashboard.pages.media_library.upload_button')}
              </>
            )}
          </Button>
        </div>
      </motion.div>

      {/* Sélecteur de projet */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="mb-4 sm:mb-6"
      >
        <ProjectSelector
          selectedProjectId={selectedProjectId}
          onSelectProject={setSelectedProjectId}
          showAllOption={true}
        />
      </motion.div>

      {/* Toolbar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-4 sm:mb-6"
      >
        <Card
          className="p-3 sm:p-4"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <div className="flex items-center gap-3 sm:gap-4 flex-wrap">
            <div className="flex-1 w-full sm:w-auto sm:min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-tertiary)' }} />
                <Input
                  placeholder={t('dashboard.pages.media_library.search_placeholder')}
                  className="pl-10"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderColor: 'var(--border-primary)',
                    color: 'var(--text-primary)',
                  }}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  >
                    <X className="w-4 h-4 text-muted-foreground hover:text-white" />
                  </button>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button
                variant={filter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("all")}
                className={`${filter === "all" ? "gold-gradient" : "border-gold/30"} flex-1 sm:flex-none text-xs sm:text-sm`}
              >
                {t('dashboard.pages.media_library.filters.all')}
              </Button>
              <Button
                variant={filter === "image" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("image")}
                className={`${filter === "image" ? "gold-gradient" : "border-gold/30"} flex-1 sm:flex-none text-xs sm:text-sm`}
              >
                <Image className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('dashboard.pages.media_library.filters.images')}</span>
              </Button>
              <Button
                variant={filter === "video" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("video")}
                className={`${filter === "video" ? "gold-gradient" : "border-gold/30"} flex-1 sm:flex-none text-xs sm:text-sm`}
              >
                <Video className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">{t('dashboard.pages.media_library.filters.videos')}</span>
              </Button>
            </div>

            <div className="hidden sm:flex items-center gap-2 border-l border-border pl-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("grid")}
                className={viewMode === "grid" ? "text-gold" : ""}
              >
                <Grid3x3 className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode("list")}
                className={viewMode === "list" ? "text-gold" : ""}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Media Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
        </div>
      ) : filteredItems.length === 0 ? (
        <Card
          className="p-12 text-center"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <Upload className="w-12 h-12 mx-auto mb-4" style={{ color: 'var(--text-secondary)' }} />
          <p className="mb-2" style={{ color: 'var(--text-secondary)' }}>
            {t('dashboard.pages.media_library.no_media_found')}
          </p>
          <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
            {searchQuery ? t('dashboard.pages.media_library.try_another_search') : t('dashboard.pages.media_library.upload_first_media')}
          </p>
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
          {filteredItems.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className="overflow-hidden transition-all duration-300 group"
                style={{
                  backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                  borderColor: 'var(--border-primary)',
                  backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
                }}
              >
                <div className="aspect-square bg-accent/10 relative overflow-hidden">
                  {item.type === "video" ? (
                    <video
                      src={item.url}
                      className="w-full h-full object-cover"
                      onClick={() => setSelectedFile(item)}
                    />
                  ) : (
                    <img
                      src={item.url}
                      alt={item.name}
                      className="w-full h-full object-cover cursor-pointer"
                      onClick={() => setSelectedFile(item)}
                    />
                  )}
                  {item.type === "video" && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <Play className="w-12 h-12 text-white/80" />
                    </div>
                  )}
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="bg-black/50 hover:bg-black/70"
                      onClick={() => startEdit(item)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="bg-black/50 hover:bg-red-500/70"
                      onClick={() => handleDelete(item.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="p-3 sm:p-4">
                  {editingId === item.id ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        className="h-8 text-sm"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleRename(item.id);
                          if (e.key === 'Escape') cancelEdit();
                        }}
                      />
                      <Button size="sm" onClick={() => handleRename(item.id)}>
                        <Check className="w-3 h-3" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={cancelEdit}>
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <h4 className="mb-1 truncate text-sm sm:text-base">{item.name}</h4>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm text-muted-foreground gap-1">
                        <span className="truncate">
                          {new Date(item.created_at).toLocaleDateString('fr-FR')}
                        </span>
                        <span>{mediaService.formatSize(item.size)}</span>
                      </div>
                    </>
                  )}
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      ) : (
        <Card
          className="overflow-hidden"
          style={{
            backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
            borderColor: 'var(--border-primary)',
            backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
          }}
        >
          <div style={{ borderColor: 'var(--border-primary)' }} className="divide-y">
            {filteredItems.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="p-4 hover:bg-secondary/50 transition-colors cursor-pointer flex items-center gap-4"
              >
                <div className="w-16 h-16 rounded-lg bg-accent/10 flex items-center justify-center">
                  {item.type === "video" ? (
                    <Video className="w-6 h-6 text-gold" />
                  ) : (
                    <Image className="w-6 h-6 text-gold" />
                  )}
                </div>
                <div className="flex-1">
                  <h4>{item.name}</h4>
                  <p className="text-sm text-muted-foreground">{item.type === "video" ? t('dashboard.pages.media_library.list_view.video') : t('dashboard.pages.media_library.list_view.image')}</p>
                </div>
                <div className="text-sm text-muted-foreground">
                  {item.date}
                </div>
                <div className="text-sm text-muted-foreground">
                  {item.size}
                </div>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </div>
        </Card>
      )}

      {/* Preview Modal */}
      {selectedFile && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: theme === 'light' ? 'rgba(60, 42, 24, 0.8)' : 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(8px)',
          }}
          onClick={() => setSelectedFile(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-4xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <Card
              className="p-6"
              style={{
                backgroundColor: theme === 'light' ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                borderColor: 'var(--border-primary)',
                backdropFilter: theme === 'light' ? 'var(--blur-glass)' : 'none',
              }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold" style={{ color: 'var(--text-heading)' }}>
                  {selectedFile.name}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedFile(null)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="mb-4 rounded-lg overflow-hidden bg-black flex items-center justify-center" style={{ height: '400px' }}>
                {selectedFile.type === 'video' ? (
                  <video
                    src={selectedFile.url}
                    controls
                    className="max-w-full max-h-full object-contain"
                    style={{ maxHeight: '400px' }}
                  />
                ) : (
                  <img
                    src={selectedFile.url}
                    alt={selectedFile.name}
                    className="max-w-full max-h-full object-contain"
                    style={{ maxHeight: '400px' }}
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.media_library.preview.type')}
                  </p>
                  <p className="capitalize" style={{ color: 'var(--text-heading)' }}>
                    {selectedFile.type}
                  </p>
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.media_library.preview.size')}
                  </p>
                  <p style={{ color: 'var(--text-heading)' }}>
                    {mediaService.formatSize(selectedFile.size)}
                  </p>
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.media_library.preview.created_on')}
                  </p>
                  <p style={{ color: 'var(--text-heading)' }}>
                    {new Date(selectedFile.created_at).toLocaleString('fr-FR')}
                  </p>
                </div>
                <div>
                  <p style={{ color: 'var(--text-secondary)' }}>
                    {t('dashboard.pages.media_library.preview.actions')}
                  </p>
                  <div className="flex gap-2 mt-1">
                    <Button size="sm" variant="outline" onClick={() => {
                      setSelectedFile(null);
                      startEdit(selectedFile);
                    }}>
                      <Edit2 className="w-3 h-3 mr-1" />
                      {t('dashboard.pages.media_library.preview.rename')}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-red-500/30 hover:bg-red-500/10"
                      onClick={() => {
                        setSelectedFile(null);
                        handleDelete(selectedFile.id);
                      }}
                    >
                      <Trash2 className="w-3 h-3 mr-1" />
                      {t('dashboard.pages.media_library.preview.delete')}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
