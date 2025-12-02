-- ========================================
-- Migration: Fix API Key Prefix Length
-- Date: December 2025
-- ========================================

-- Augmenter la taille de key_prefix de VARCHAR(8) à VARCHAR(16)
-- Pour permettre le format "bp_xxxxxxxx" (11 caractères)
ALTER TABLE api_keys ALTER COLUMN key_prefix TYPE VARCHAR(16);

-- Vérification
SELECT 'Column key_prefix updated to VARCHAR(16)' AS status;
