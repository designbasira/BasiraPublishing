#!/usr/bin/env node

/**
 * Script pour exécuter automatiquement les migrations Supabase
 *
 * Usage: node scripts/run-migrations.js [--apply]
 *
 * Sans --apply : Affiche les migrations en attente
 * Avec --apply : Exécute les migrations via la fonction RPC exec_sql
 *
 * IMPORTANT: La migration 000_create_exec_sql_function.sql doit être
 * exécutée manuellement en premier pour activer les migrations automatiques.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// Charger les variables d'environnement depuis .env
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) {
      process.env[match[1].trim()] = match[2].trim();
    }
  });
}

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('❌ Configuration manquante: VITE_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY');
  console.error('   Vérifiez votre fichier .env');
  process.exit(1);
}

const projectRef = SUPABASE_URL.replace('https://', '').replace('.supabase.co', '');
const applyMigrations = process.argv.includes('--apply');

/**
 * Exécute une requête SQL via la fonction RPC exec_sql
 */
function executeSql(sql) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({ query: sql });

    const options = {
      hostname: `${projectRef}.supabase.co`,
      port: 443,
      path: '/rest/v1/rpc/exec_sql',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'Content-Length': Buffer.byteLength(postData),
        'Prefer': 'return=representation'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve({ success: true, data: result });
          } else {
            resolve({ success: false, error: data, statusCode: res.statusCode });
          }
        } catch {
          resolve({ success: false, error: data, statusCode: res.statusCode });
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

/**
 * Récupère les migrations déjà exécutées
 */
function getExecutedMigrations() {
  return new Promise((resolve) => {
    const options = {
      hostname: `${projectRef}.supabase.co`,
      port: 443,
      path: '/rest/v1/_migrations?select=name',
      method: 'GET',
      headers: {
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`
      }
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (Array.isArray(result)) {
            resolve(result.map(r => r.name));
          } else {
            resolve([]);
          }
        } catch {
          resolve([]);
        }
      });
    });

    req.on('error', () => resolve([]));
    req.end();
  });
}

/**
 * Enregistre une migration comme exécutée
 */
function recordMigration(name) {
  return new Promise((resolve) => {
    const postData = JSON.stringify({ name });

    const options = {
      hostname: `${projectRef}.supabase.co`,
      port: 443,
      path: '/rest/v1/_migrations',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'apikey': SERVICE_ROLE_KEY,
        'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
        'Content-Length': Buffer.byteLength(postData),
        'Prefer': 'return=minimal'
      }
    };

    const req = https.request(options, (res) => {
      res.on('data', () => {});
      res.on('end', () => resolve(res.statusCode < 300));
    });

    req.on('error', () => resolve(false));
    req.write(postData);
    req.end();
  });
}

/**
 * Affiche et/ou exécute les migrations
 */
async function runMigrations() {
  const migrationsDir = path.join(__dirname, '..', 'supabase', 'migrations');

  if (!fs.existsSync(migrationsDir)) {
    console.log('📁 Dossier supabase/migrations/ non trouvé');
    return;
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    console.log('✅ Aucune migration trouvée');
    return;
  }

  const executedMigrations = await getExecutedMigrations();

  console.log('');
  console.log('╔════════════════════════════════════════════════════════════════╗');
  console.log('║              🗄️  MIGRATIONS SUPABASE                           ║');
  console.log('╚════════════════════════════════════════════════════════════════╝');
  console.log('');

  const pendingMigrations = [];

  for (const file of files) {
    const isExecuted = executedMigrations.includes(file);
    const status = isExecuted ? '✅' : '⏳';
    console.log(`  ${status} ${file}`);
    if (!isExecuted) {
      pendingMigrations.push(file);
    }
  }

  console.log('');

  if (pendingMigrations.length === 0) {
    console.log('✅ Toutes les migrations sont à jour!');
    return;
  }

  console.log(`📋 ${pendingMigrations.length} migration(s) en attente`);
  console.log('');

  if (!applyMigrations) {
    // Mode affichage seulement
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('Pour appliquer les migrations automatiquement:');
    console.log('  node scripts/run-migrations.js --apply');
    console.log('');
    console.log('Ou manuellement via le Dashboard Supabase:');
    console.log(`  https://supabase.com/dashboard/project/${projectRef}/sql/new`);
    console.log('');

    // Afficher le SQL combiné pour copier-coller
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('SQL à exécuter:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');

    for (const file of pendingMigrations) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');
      console.log(`-- ========================================`);
      console.log(`-- ${file}`);
      console.log(`-- ========================================`);
      console.log(sql);
      console.log('');
    }

    return;
  }

  // Mode application
  console.log('🚀 Application des migrations...');
  console.log('');

  for (const file of pendingMigrations) {
    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, 'utf8');

    process.stdout.write(`  🔄 ${file}... `);

    const result = await executeSql(sql);

    if (result.success) {
      await recordMigration(file);
      console.log('✅');
    } else {
      console.log('❌');
      console.log(`     Erreur: ${result.error}`);

      if (result.statusCode === 404) {
        console.log('');
        console.log('⚠️  La fonction exec_sql n\'existe pas encore.');
        console.log('   Exécutez d\'abord manuellement la migration:');
        console.log('   supabase/migrations/000_create_exec_sql_function.sql');
        console.log('');
        console.log(`   Dashboard: https://supabase.com/dashboard/project/${projectRef}/sql/new`);
      }

      return;
    }
  }

  console.log('');
  console.log('✅ Toutes les migrations ont été appliquées!');
}

// Point d'entrée
runMigrations().catch(err => {
  console.error('❌ Erreur:', err.message);
  process.exit(1);
});
