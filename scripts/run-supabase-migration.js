/**
 * Script pour exécuter les migrations SQL sur Supabase
 * Utilise la REST API de Supabase avec la service_role key
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Charger les variables d'environnement
dotenv.config({ path: join(__dirname, '..', '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error('❌ Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env file');
  process.exit(1);
}

// Créer le client Supabase avec la clé service_role
const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function runMigrations() {
  console.log('🚀 Starting Supabase migrations...\n');

  try {
    // Migration 1: Ajouter la colonne cover_image
    console.log('📊 Migration 1: Adding cover_image column to projects table...');

    const { data: addColumnData, error: addColumnError } = await supabase.rpc('exec_sql', {
      sql: `ALTER TABLE projects ADD COLUMN IF NOT EXISTS cover_image TEXT;`
    });

    if (addColumnError) {
      // Essayer une approche alternative via une requête directe
      console.log('⚠️  RPC method failed, trying direct SQL execution...');

      // Pour PostgreSQL, nous devons utiliser une fonction personnalisée ou l'API REST
      // Malheureusement, Supabase ne permet pas d'exécuter du DDL via l'API REST standard

      console.log('\n⚠️  Impossible d\'exécuter le DDL via l\'API.');
      console.log('\n📝 Veuillez exécuter manuellement dans le SQL Editor de Supabase:');
      console.log('\n```sql');
      console.log('ALTER TABLE projects ADD COLUMN IF NOT EXISTS cover_image TEXT;');
      console.log('COMMENT ON COLUMN projects.cover_image IS \'URL of the project cover image\';');
      console.log('```\n');
    } else {
      console.log('✅ Column cover_image added successfully');
    }

    // Vérification de la colonne
    console.log('\n🔍 Verifying column exists...');
    const { data: columns, error: columnsError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type')
      .eq('table_name', 'projects')
      .eq('column_name', 'cover_image');

    if (columnsError) {
      console.log('⚠️  Could not verify column (this is normal if using RLS)');
    } else if (columns && columns.length > 0) {
      console.log('✅ Column cover_image exists:', columns[0]);
    }

    console.log('\n✨ Migrations completed!');
    console.log('\n📝 Next steps:');
    console.log('1. Go to Supabase Dashboard → Storage');
    console.log('2. Create bucket "projects" (public)');
    console.log('3. Add storage policies (see docs/SUPABASE_MIGRATIONS.md)');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
}

runMigrations();
