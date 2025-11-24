# Supabase Database Migrations

This document contains the SQL migrations that need to be executed in the Supabase dashboard.

## Migration: Add cover_image to projects table

**Date**: 2025-11-24
**Description**: Add cover_image column to store project cover images

### SQL to Execute

```sql
-- Add cover_image column to projects table
ALTER TABLE projects
ADD COLUMN cover_image TEXT;

-- Add comment to the column
COMMENT ON COLUMN projects.cover_image IS 'URL of the project cover image stored in Supabase Storage';
```

## Storage Bucket Setup

### Create Storage Bucket for Project Images

1. Go to Supabase Dashboard → Storage
2. Create a new bucket with the following settings:
   - **Bucket name**: `projects`
   - **Public bucket**: ✅ Yes (images need to be publicly accessible)
   - **File size limit**: 5MB (recommended)
   - **Allowed MIME types**: `image/jpeg`, `image/png`, `image/webp`, `image/gif`

### Storage Policies

After creating the bucket, add these RLS policies:

```sql
-- Policy: Allow authenticated users to upload images
CREATE POLICY "Allow authenticated users to upload project images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'projects' AND
  (storage.foldername(name))[1] = 'project-covers'
);

-- Policy: Allow public read access to project images
CREATE POLICY "Allow public read access to project images"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'projects');

-- Policy: Allow users to delete their own project images
CREATE POLICY "Allow users to delete their project images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'projects' AND
  (storage.foldername(name))[1] = 'project-covers'
);
```

## How to Apply These Migrations

1. Log in to your Supabase Dashboard: https://cyyahmwjvfnyqjbekaom.supabase.co
2. Go to **SQL Editor**
3. Copy and paste the SQL commands above
4. Click **Run** to execute

## Verification

After applying the migrations, verify:

1. ✅ `projects` table has `cover_image` column
2. ✅ `projects` storage bucket exists and is public
3. ✅ Storage policies are in place
4. ✅ Test upload from the application works

## Rollback (if needed)

```sql
-- Remove cover_image column
ALTER TABLE projects
DROP COLUMN cover_image;

-- Delete storage bucket (from Dashboard UI)
-- Cannot be done via SQL
```
