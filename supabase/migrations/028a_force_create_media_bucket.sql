-- ========================================
-- Migration 027: Force Create Media Storage Bucket
-- Ensures the media-files bucket exists with correct settings
-- ========================================

-- Create or update the bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'media-files',
    'media-files',
    true,
    104857600, -- 100MB
    ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'video/mp4', 'video/webm', 'video/quicktime']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 104857600,
    allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'video/mp4', 'video/webm', 'video/quicktime'];

-- Ensure RLS is enabled on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies to avoid conflicts
DROP POLICY IF EXISTS "media_files_public_read" ON storage.objects;
DROP POLICY IF EXISTS "media_files_auth_insert" ON storage.objects;
DROP POLICY IF EXISTS "media_files_auth_update" ON storage.objects;
DROP POLICY IF EXISTS "media_files_auth_delete" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read for media-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated insert for media-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated update for media-files" ON storage.objects;
DROP POLICY IF EXISTS "Allow authenticated delete for media-files" ON storage.objects;

-- Create fresh policies
-- Policy 1: Anyone can view/download files (public bucket)
CREATE POLICY "Allow public read for media-files"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'media-files');

-- Policy 2: Authenticated users can upload files
CREATE POLICY "Allow authenticated insert for media-files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'media-files');

-- Policy 3: Authenticated users can update files
CREATE POLICY "Allow authenticated update for media-files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'media-files')
WITH CHECK (bucket_id = 'media-files');

-- Policy 4: Authenticated users can delete files
CREATE POLICY "Allow authenticated delete for media-files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'media-files');

-- Verification query
SELECT
    b.id as bucket_id,
    b.name as bucket_name,
    b.public as is_public,
    b.file_size_limit,
    'Bucket configured successfully' as status
FROM storage.buckets b
WHERE b.id = 'media-files';
