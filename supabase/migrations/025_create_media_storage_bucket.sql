-- ========================================
-- Migration 025: Create Media Storage Bucket
-- Creates the 'media-files' bucket in Supabase Storage
-- ========================================

-- Create the media-files bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'media-files',
    'media-files',
    true,
    104857600, -- 100MB max file size
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/svg+xml',
        'video/mp4',
        'video/webm',
        'video/quicktime',
        'video/x-msvideo',
        'audio/mpeg',
        'audio/wav',
        'audio/ogg',
        'application/pdf'
    ]
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 104857600,
    allowed_mime_types = ARRAY[
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'image/svg+xml',
        'video/mp4',
        'video/webm',
        'video/quicktime',
        'video/x-msvideo',
        'audio/mpeg',
        'audio/wav',
        'audio/ogg',
        'application/pdf'
    ];

-- ============================================================================
-- Storage Policies for media-files bucket
-- ============================================================================

-- Drop existing policies if they exist (to avoid conflicts)
DROP POLICY IF EXISTS "Users can upload their own media files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own media files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own media files" ON storage.objects;
DROP POLICY IF EXISTS "Public can view media files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload media" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view media files" ON storage.objects;

-- Policy: Authenticated users can upload to media-files bucket
CREATE POLICY "Authenticated users can upload media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'media-files');

-- Policy: Users can update their own files
CREATE POLICY "Users can update their own media files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'media-files' AND (auth.uid())::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'media-files');

-- Policy: Users can delete their own files
CREATE POLICY "Users can delete their own media files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'media-files' AND (auth.uid())::text = (storage.foldername(name))[1]);

-- Policy: Anyone can view media files (public bucket)
CREATE POLICY "Anyone can view media files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'media-files');

-- ============================================================================
-- Verification
-- ============================================================================
SELECT 'Migration 025 completed: Media Storage Bucket created' AS status;
