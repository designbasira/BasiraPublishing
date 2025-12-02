-- Cleanup script: Run this FIRST before running 004_add_external_account_id.sql
-- Date: 2025-11-25
-- Purpose: Remove old constraints and indexes that conflict with the new migration

-- Step 1: Drop the old unique constraint (this will also remove its index)
ALTER TABLE social_connections
DROP CONSTRAINT IF EXISTS social_connections_unique_per_account CASCADE;

-- Step 2: Drop the old platform-only constraint if it exists
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'social_connections_platform_key'
    ) THEN
        ALTER TABLE social_connections DROP CONSTRAINT social_connections_platform_key CASCADE;
    END IF;
END $$;

-- Step 3: Drop any remaining indexes from previous attempts
DROP INDEX IF EXISTS social_connections_unique_per_username CASCADE;
DROP INDEX IF EXISTS idx_social_connections_external_id CASCADE;
DROP INDEX IF EXISTS idx_social_connections_user_platform CASCADE;

-- Now you can run 004_add_external_account_id.sql
