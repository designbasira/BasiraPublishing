/**
 * Media Selector Modal
 * Permet de sélectionner des médias depuis la bibliothèque
 */

import { motion } from "motion/react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { useState, useEffect } from "react";
import { X, Search, Image as ImageIcon, Video as VideoIcon, Check, Loader2 } from "lucide-react";
import { MediaService, MediaFile } from "../services/MediaService";
import { useTheme } from "../contexts/ThemeContext";

interface MediaSelectorProps {
  onSelect: (media: MediaFile | MediaFile[]) => void;
  onClose: () => void;
  multiSelect?: boolean;
  filterType?: 'all' | 'image' | 'video';
}

export function MediaSelector({ onSelect, onClose, multiSelect = false, filterType = 'all' }: MediaSelectorProps) {
  const { theme } = useTheme();
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [filteredItems, setFilteredItems] = useState<MediaFile[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const mediaService = new MediaService();

  useEffect(() => {
    loadMediaFiles();
  }, []);

  useEffect(() => {
    filterMedia();
  }, [searchQuery, mediaFiles, filterType]);

  async function loadMediaFiles() {
    setLoading(true);
    try {
      const files = await mediaService.getAllMedia();
      setMediaFiles(files);
    } catch (err) {
      console.error('Error loading media files:', err);
    } finally {
      setLoading(false);
    }
  }

  function filterMedia() {
    let filtered = mediaFiles;

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(item => item.type === filterType);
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

  function toggleSelection(id: string) {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      if (!multiSelect) {
        newSelected.clear();
      }
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  }

  function handleSelect() {
    const selectedMedia = mediaFiles.filter(m => selectedIds.has(m.id));
    if (selectedMedia.length === 0) {
      alert('Veuillez sélectionner au moins un média');
      return;
    }

    if (multiSelect) {
      onSelect(selectedMedia);
    } else {
      onSelect(selectedMedia[0]);
    }
    onClose();
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{
        backgroundColor: theme === 'light' ? 'rgba(60, 42, 24, 0.6)' : 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(8px)',
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="max-w-5xl w-full max-h-[90vh] overflow-hidden rounded-[18px]"
        style={{
          backgroundColor: theme === 'light' ? 'rgba(217, 207, 187, 0.85)' : 'var(--bg-secondary)',
          border: '1px solid #C8BDA9',
          backdropFilter: theme === 'light' ? 'blur(22px)' : 'none',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl" style={{ color: theme === 'light' ? '#2A1F12' : 'var(--text-heading)' }}>
                Bibliothèque Média
              </h3>
              <p className="text-sm" style={{ color: theme === 'light' ? '#4A3B2B' : 'var(--text-secondary)' }}>
                {multiSelect ? 'Sélectionnez un ou plusieurs médias' : 'Sélectionnez un média'}
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>

          {/* Search */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4" style={{ color: '#6B5A48' }} />
            <Input
              placeholder="Rechercher des médias..."
              className="pl-10 border-border"
              style={{
                backgroundColor: '#FFFFFF',
                color: '#2A1F12',
              }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 transform -translate-y-1/2"
              >
                <X className="w-4 h-4 hover:text-[#2A1F12]" style={{ color: '#6B5A48' }} />
              </button>
            )}
          </div>

          {/* Media Grid */}
          <div className="flex-1 overflow-y-auto mb-4">
            {loading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-gold" />
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground mb-2">Aucun média trouvé</p>
                <p className="text-sm text-muted-foreground">
                  {searchQuery ? 'Essayez une autre recherche' : 'Uploadez des médias dans la bibliothèque'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                {filteredItems.map((item) => {
                  const isSelected = selectedIds.has(item.id);
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="relative group"
                      onClick={() => toggleSelection(item.id)}
                    >
                      <div
                        className={`aspect-square rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${
                          isSelected
                            ? 'border-gold shadow-lg shadow-gold/50'
                            : 'border-transparent hover:border-gold/50'
                        }`}
                      >
                        {item.type === 'video' ? (
                          <div className="relative w-full h-full">
                            <video
                              src={item.url}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                              <VideoIcon className="w-8 h-8 text-white/80" />
                            </div>
                          </div>
                        ) : (
                          <img
                            src={item.url}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        )}
                        {isSelected && (
                          <div className="absolute inset-0 bg-gold/20 flex items-center justify-center">
                            <div className="bg-gold rounded-full p-2">
                              <Check className="w-4 h-4 text-black" />
                            </div>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 truncate">
                        {item.name}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-4 border-t border-border">
            <p className="text-sm" style={{ color: theme === 'light' ? '#4A3B2B' : 'var(--text-secondary)' }}>
              {selectedIds.size} média(s) sélectionné(s)
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onClose}
                style={{
                  backgroundColor: theme === 'light' ? '#FFFFFF' : undefined,
                  color: theme === 'light' ? '#2A1F12' : undefined,
                }}
              >
                Annuler
              </Button>
              <Button
                onClick={handleSelect}
                disabled={selectedIds.size === 0}
                style={{
                  backgroundColor: theme === 'dark' ? '#FFC327' : undefined,
                  color: theme === 'dark' ? '#1A1406' : undefined,
                  boxShadow: theme === 'dark' ? '0 0 12px rgba(255, 195, 39, 0.45)' : undefined,
                }}
                className={theme === 'light' ? 'gold-gradient hover:gold-glow' : 'hover:bg-[#E0AC14]'}
                onFocus={(e) => {
                  if (theme === 'dark') {
                    e.currentTarget.style.outline = '3px solid rgba(255, 195, 39, 0.35)';
                    e.currentTarget.style.outlineOffset = '0px';
                  }
                }}
                onBlur={(e) => {
                  e.currentTarget.style.outline = 'none';
                }}
              >
                Sélectionner
              </Button>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
