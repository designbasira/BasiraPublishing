-- ========================================
-- Migration 015: Media Library Tables
-- MEDIA-003: Bibliothèque médias avec stockage Supabase
-- ========================================

-- ============================================================================
-- Table: media_files - Fichiers médias uploadés
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.media_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,

    -- Informations du fichier
    name TEXT NOT NULL,
    original_name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('image', 'video', 'audio', 'document')),
    mime_type TEXT NOT NULL,
    size BIGINT NOT NULL DEFAULT 0,

    -- Stockage
    storage_path TEXT NOT NULL,
    storage_bucket TEXT NOT NULL DEFAULT 'media-files',
    url TEXT NOT NULL,
    thumbnail_url TEXT,

    -- Métadonnées média
    width INTEGER,
    height INTEGER,
    duration NUMERIC, -- Pour les vidéos/audio en secondes
    aspect_ratio TEXT,

    -- Organisation
    folder_id UUID REFERENCES public.media_folders(id) ON DELETE SET NULL,
    tags TEXT[] DEFAULT '{}',
    description TEXT,
    alt_text TEXT,

    -- Statut
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('uploading', 'processing', 'active', 'archived', 'deleted')),
    is_favorite BOOLEAN DEFAULT FALSE,

    -- Versions optimisées
    optimized_versions JSONB DEFAULT '{}', -- { "thumbnail": "url", "medium": "url", "large": "url" }

    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,

    -- Contrainte d'unicité
    CONSTRAINT unique_storage_path UNIQUE (storage_bucket, storage_path)
);

-- ============================================================================
-- Table: media_folders - Dossiers pour organiser les médias
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.media_folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES public.media_folders(id) ON DELETE CASCADE,

    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    color TEXT,
    icon TEXT,

    -- Compteurs (dénormalisés pour performance)
    files_count INTEGER DEFAULT 0,
    subfolders_count INTEGER DEFAULT 0,
    total_size BIGINT DEFAULT 0,

    -- Ordre d'affichage
    position INTEGER DEFAULT 0,

    -- Audit
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    -- Contrainte d'unicité par projet et parent
    CONSTRAINT unique_folder_name UNIQUE (user_id, project_id, parent_id, slug)
);

-- Ajouter la contrainte de clé étrangère après création des deux tables
ALTER TABLE public.media_files
ADD CONSTRAINT fk_media_folder
FOREIGN KEY (folder_id) REFERENCES public.media_folders(id) ON DELETE SET NULL;

-- ============================================================================
-- Table: media_usage - Suivi de l'utilisation des médias
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.media_usage (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    media_id UUID NOT NULL REFERENCES public.media_files(id) ON DELETE CASCADE,

    -- Contexte d'utilisation
    entity_type TEXT NOT NULL, -- 'post', 'draft', 'scheduled_post', 'profile'
    entity_id UUID NOT NULL,

    -- Position dans l'entité (pour carrousels)
    position INTEGER DEFAULT 0,

    -- Métadonnées d'utilisation
    usage_context JSONB DEFAULT '{}', -- { "platform": "instagram", "format": "feed" }

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- Indexes pour media_files
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_media_files_user_id ON public.media_files(user_id);
CREATE INDEX IF NOT EXISTS idx_media_files_project_id ON public.media_files(project_id);
CREATE INDEX IF NOT EXISTS idx_media_files_folder_id ON public.media_files(folder_id);
CREATE INDEX IF NOT EXISTS idx_media_files_type ON public.media_files(type);
CREATE INDEX IF NOT EXISTS idx_media_files_status ON public.media_files(status);
CREATE INDEX IF NOT EXISTS idx_media_files_created_at ON public.media_files(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_media_files_is_favorite ON public.media_files(is_favorite) WHERE is_favorite = TRUE;
CREATE INDEX IF NOT EXISTS idx_media_files_tags ON public.media_files USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_media_files_name_search ON public.media_files USING GIN(to_tsvector('french', name));

-- ============================================================================
-- Indexes pour media_folders
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_media_folders_user_id ON public.media_folders(user_id);
CREATE INDEX IF NOT EXISTS idx_media_folders_project_id ON public.media_folders(project_id);
CREATE INDEX IF NOT EXISTS idx_media_folders_parent_id ON public.media_folders(parent_id);

-- ============================================================================
-- Indexes pour media_usage
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_media_usage_media_id ON public.media_usage(media_id);
CREATE INDEX IF NOT EXISTS idx_media_usage_entity ON public.media_usage(entity_type, entity_id);

-- ============================================================================
-- RLS Policies
-- ============================================================================
ALTER TABLE public.media_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_usage ENABLE ROW LEVEL SECURITY;

-- Policies pour media_files
CREATE POLICY "Users can view their own media files"
    ON public.media_files FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own media files"
    ON public.media_files FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own media files"
    ON public.media_files FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own media files"
    ON public.media_files FOR DELETE
    USING (auth.uid() = user_id);

-- Policies pour media_folders
CREATE POLICY "Users can view their own folders"
    ON public.media_folders FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own folders"
    ON public.media_folders FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own folders"
    ON public.media_folders FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own folders"
    ON public.media_folders FOR DELETE
    USING (auth.uid() = user_id);

-- Policies pour media_usage
CREATE POLICY "Users can view media usage for their files"
    ON public.media_usage FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.media_files
            WHERE media_files.id = media_usage.media_id
            AND media_files.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can manage media usage for their files"
    ON public.media_usage FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.media_files
            WHERE media_files.id = media_usage.media_id
            AND media_files.user_id = auth.uid()
        )
    );

-- ============================================================================
-- Triggers
-- ============================================================================

-- Trigger pour mettre à jour updated_at
CREATE OR REPLACE FUNCTION update_media_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_media_files_updated_at
    BEFORE UPDATE ON public.media_files
    FOR EACH ROW
    EXECUTE FUNCTION update_media_updated_at();

CREATE TRIGGER trigger_media_folders_updated_at
    BEFORE UPDATE ON public.media_folders
    FOR EACH ROW
    EXECUTE FUNCTION update_media_updated_at();

-- Trigger pour mettre à jour les compteurs de dossiers
CREATE OR REPLACE FUNCTION update_folder_counters()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        UPDATE public.media_folders
        SET files_count = files_count + 1,
            total_size = total_size + NEW.size
        WHERE id = NEW.folder_id;
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        UPDATE public.media_folders
        SET files_count = files_count - 1,
            total_size = total_size - OLD.size
        WHERE id = OLD.folder_id;
        RETURN OLD;
    ELSIF TG_OP = 'UPDATE' AND NEW.folder_id IS DISTINCT FROM OLD.folder_id THEN
        -- Décrémenter l'ancien dossier
        IF OLD.folder_id IS NOT NULL THEN
            UPDATE public.media_folders
            SET files_count = files_count - 1,
                total_size = total_size - OLD.size
            WHERE id = OLD.folder_id;
        END IF;
        -- Incrémenter le nouveau dossier
        IF NEW.folder_id IS NOT NULL THEN
            UPDATE public.media_folders
            SET files_count = files_count + 1,
                total_size = total_size + NEW.size
            WHERE id = NEW.folder_id;
        END IF;
        RETURN NEW;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_folder_counters
    AFTER INSERT OR DELETE OR UPDATE ON public.media_files
    FOR EACH ROW
    EXECUTE FUNCTION update_folder_counters();

-- ============================================================================
-- Functions
-- ============================================================================

-- Fonction pour obtenir les statistiques médias d'un utilisateur
CREATE OR REPLACE FUNCTION get_media_stats(p_user_id UUID, p_project_id UUID DEFAULT NULL)
RETURNS TABLE (
    total_files BIGINT,
    total_images BIGINT,
    total_videos BIGINT,
    total_size BIGINT,
    total_folders BIGINT,
    favorites_count BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        COUNT(*)::BIGINT AS total_files,
        COUNT(*) FILTER (WHERE type = 'image')::BIGINT AS total_images,
        COUNT(*) FILTER (WHERE type = 'video')::BIGINT AS total_videos,
        COALESCE(SUM(size), 0)::BIGINT AS total_size,
        (SELECT COUNT(*)::BIGINT FROM public.media_folders WHERE user_id = p_user_id AND (p_project_id IS NULL OR project_id = p_project_id)) AS total_folders,
        COUNT(*) FILTER (WHERE is_favorite = TRUE)::BIGINT AS favorites_count
    FROM public.media_files
    WHERE user_id = p_user_id
    AND status = 'active'
    AND (p_project_id IS NULL OR project_id = p_project_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour rechercher des médias
CREATE OR REPLACE FUNCTION search_media(
    p_user_id UUID,
    p_query TEXT,
    p_type TEXT DEFAULT NULL,
    p_project_id UUID DEFAULT NULL,
    p_folder_id UUID DEFAULT NULL,
    p_tags TEXT[] DEFAULT NULL,
    p_limit INTEGER DEFAULT 50,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    name TEXT,
    type TEXT,
    url TEXT,
    thumbnail_url TEXT,
    size BIGINT,
    width INTEGER,
    height INTEGER,
    created_at TIMESTAMPTZ,
    tags TEXT[],
    is_favorite BOOLEAN
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        mf.id,
        mf.name,
        mf.type,
        mf.url,
        mf.thumbnail_url,
        mf.size,
        mf.width,
        mf.height,
        mf.created_at,
        mf.tags,
        mf.is_favorite
    FROM public.media_files mf
    WHERE mf.user_id = p_user_id
    AND mf.status = 'active'
    AND (p_query IS NULL OR p_query = '' OR mf.name ILIKE '%' || p_query || '%')
    AND (p_type IS NULL OR mf.type = p_type)
    AND (p_project_id IS NULL OR mf.project_id = p_project_id)
    AND (p_folder_id IS NULL OR mf.folder_id = p_folder_id)
    AND (p_tags IS NULL OR mf.tags && p_tags)
    ORDER BY mf.created_at DESC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour obtenir l'arborescence des dossiers
CREATE OR REPLACE FUNCTION get_folder_tree(p_user_id UUID, p_project_id UUID DEFAULT NULL)
RETURNS TABLE (
    id UUID,
    name TEXT,
    parent_id UUID,
    files_count INTEGER,
    total_size BIGINT,
    depth INTEGER,
    path TEXT[]
) AS $$
WITH RECURSIVE folder_tree AS (
    -- Dossiers racine
    SELECT
        f.id,
        f.name,
        f.parent_id,
        f.files_count,
        f.total_size,
        0 AS depth,
        ARRAY[f.name] AS path
    FROM public.media_folders f
    WHERE f.user_id = p_user_id
    AND f.parent_id IS NULL
    AND (p_project_id IS NULL OR f.project_id = p_project_id)

    UNION ALL

    -- Sous-dossiers
    SELECT
        f.id,
        f.name,
        f.parent_id,
        f.files_count,
        f.total_size,
        ft.depth + 1,
        ft.path || f.name
    FROM public.media_folders f
    INNER JOIN folder_tree ft ON f.parent_id = ft.id
    WHERE f.user_id = p_user_id
)
SELECT * FROM folder_tree ORDER BY path;
$$ LANGUAGE sql SECURITY DEFINER;

-- ============================================================================
-- Vue pour le dashboard média
-- ============================================================================
CREATE OR REPLACE VIEW media_dashboard AS
SELECT
    user_id,
    project_id,
    COUNT(*) AS total_files,
    COUNT(*) FILTER (WHERE type = 'image') AS images_count,
    COUNT(*) FILTER (WHERE type = 'video') AS videos_count,
    COALESCE(SUM(size), 0) AS total_size,
    COUNT(*) FILTER (WHERE is_favorite) AS favorites_count,
    COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '7 days') AS recent_uploads,
    MAX(created_at) AS last_upload_at
FROM public.media_files
WHERE status = 'active'
GROUP BY user_id, project_id;

-- ============================================================================
-- Storage bucket setup (à exécuter manuellement dans le dashboard Supabase)
-- ============================================================================
-- INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
-- VALUES (
--     'media-files',
--     'media-files',
--     true,
--     104857600, -- 100MB
--     ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm', 'video/quicktime']
-- )
-- ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- Vérification
-- ============================================================================
SELECT 'Migration 015 completed: Media Library Tables' AS status;
