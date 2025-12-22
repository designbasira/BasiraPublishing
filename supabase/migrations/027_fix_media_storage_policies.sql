-- ========================================
-- Migration 026: Fix Media Storage Policies
-- Adds proper RLS policies for the media-files bucket
-- ========================================

-- First, ensure the bucket exists and is public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'media-files',
    'media-files',
    true,
    104857600,
    ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'video/mp4', 'video/webm']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 104857600;

-- Drop all existing policies for media-files to start fresh
DO $$
DECLARE
    policy_record RECORD;
BEGIN
    FOR policy_record IN
        SELECT policyname
        FROM pg_policies
        WHERE tablename = 'objects'
        AND schemaname = 'storage'
        AND policyname LIKE '%media%'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', policy_record.policyname);
    END LOOP;
END $$;

-- Policy 1: Anyone can view files in media-files bucket (public read)
CREATE POLICY "media_files_public_read"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'media-files');

-- Policy 2: Authenticated users can upload to media-files bucket
CREATE POLICY "media_files_auth_insert"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'media-files');

-- Policy 3: Authenticated users can update their files
CREATE POLICY "media_files_auth_update"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'media-files')
WITH CHECK (bucket_id = 'media-files');

-- Policy 4: Authenticated users can delete files (for cleanup)
CREATE POLICY "media_files_auth_delete"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'media-files');

-- Verification
SELECT 'Migration 026 completed: Media Storage Policies configured' AS status;
