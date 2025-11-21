/**
 * Script de Vérification de Configuration OAuth YouTube
 *
 * Ce script vérifie que votre configuration OAuth est correcte
 * avant de soumettre à Google pour vérification.
 *
 * Usage : node docs/scripts/verify-youtube-oauth-config.js
 */

const https = require('https');
const dns = require('dns');

// Configuration
const CONFIG = {
  domain: 'basirapublishing.com',
  requiredPages: [
    '/',
    '/privacy-policy',
    '/terms-of-service',
    '/auth/callback/youtube'
  ],
  requiredEnvVars: [
    'VITE_YOUTUBE_CLIENT_ID',
    'VITE_YOUTUBE_REDIRECT_URI',
    'VITE_APP_URL'
  ],
  googleOAuthDomain: 'accounts.google.com'
};

// Couleurs pour la console
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  bold: '\x1b[1m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function success(message) {
  log(`✓ ${message}`, 'green');
}

function error(message) {
  log(`✗ ${message}`, 'red');
}

function warning(message) {
  log(`⚠ ${message}`, 'yellow');
}

function info(message) {
  log(`ℹ ${message}`, 'blue');
}

function title(message) {
  log(`\n${'='.repeat(60)}`, 'bold');
  log(message, 'bold');
  log('='.repeat(60), 'bold');
}

// Vérifications

/**
 * 1. Vérifier le DNS TXT record pour Google Site Verification
 */
async function checkDNSVerification() {
  title('1. Vérification DNS (Google Site Verification)');

  return new Promise((resolve) => {
    dns.resolveTxt(CONFIG.domain, (err, records) => {
      if (err) {
        error(`Impossible de résoudre les enregistrements TXT pour ${CONFIG.domain}`);
        error(`Erreur: ${err.message}`);
        warning('Vous devez ajouter un enregistrement TXT DNS pour vérifier le domaine.');
        resolve(false);
        return;
      }

      const googleVerification = records.flat().find(record =>
        record.includes('google-site-verification=')
      );

      if (googleVerification) {
        success(`Enregistrement Google Site Verification trouvé`);
        info(`   ${googleVerification}`);
        resolve(true);
      } else {
        error('Aucun enregistrement google-site-verification trouvé');
        warning('Ajoutez un enregistrement TXT DNS avec la clé de vérification Google.');
        resolve(false);
      }
    });
  });
}

/**
 * 2. Vérifier que le site est accessible en HTTPS
 */
async function checkHTTPS() {
  title('2. Vérification HTTPS');

  return new Promise((resolve) => {
    const url = `https://${CONFIG.domain}`;

    https.get(url, (res) => {
      if (res.statusCode === 200) {
        success(`Site accessible en HTTPS: ${url}`);
        success(`Code de statut: ${res.statusCode}`);
        resolve(true);
      } else {
        warning(`Code de statut inattendu: ${res.statusCode}`);
        warning('Le site doit répondre avec un code 200.');
        resolve(false);
      }
    }).on('error', (err) => {
      error(`Impossible d'accéder à ${url}`);
      error(`Erreur: ${err.message}`);
      resolve(false);
    });
  });
}

/**
 * 3. Vérifier les pages requises
 */
async function checkRequiredPages() {
  title('3. Vérification des Pages Requises');

  const results = await Promise.all(
    CONFIG.requiredPages.map(path => checkPage(path))
  );

  const allPagesOk = results.every(result => result);

  if (allPagesOk) {
    success('Toutes les pages requises sont accessibles ✓');
  } else {
    error('Certaines pages ne sont pas accessibles');
  }

  return allPagesOk;
}

async function checkPage(path) {
  return new Promise((resolve) => {
    const url = `https://${CONFIG.domain}${path}`;

    https.get(url, (res) => {
      if (res.statusCode === 200 || res.statusCode === 304) {
        success(`${path} - Accessible (${res.statusCode})`);
        resolve(true);
      } else {
        error(`${path} - Non accessible (${res.statusCode})`);
        resolve(false);
      }
    }).on('error', (err) => {
      error(`${path} - Erreur: ${err.message}`);
      resolve(false);
    });
  });
}

/**
 * 4. Vérifier les variables d'environnement
 */
function checkEnvironmentVariables() {
  title('4. Vérification des Variables d\'Environnement');

  let allVarsPresent = true;

  CONFIG.requiredEnvVars.forEach(varName => {
    const value = process.env[varName];

    if (value && value !== 'undefined' && value !== '') {
      success(`${varName} - Définie`);
      if (varName === 'VITE_YOUTUBE_CLIENT_ID') {
        info(`   Format: ${value.includes('.apps.googleusercontent.com') ? 'Correct ✓' : 'Incorrect ✗'}`);
      }
    } else {
      error(`${varName} - Non définie ou vide`);
      allVarsPresent = false;
    }
  });

  if (!allVarsPresent) {
    warning('Assurez-vous que toutes les variables sont définies dans .env.production');
  }

  return allVarsPresent;
}

/**
 * 5. Vérifier la configuration OAuth (structure de l'URL)
 */
function checkOAuthURLStructure() {
  title('5. Vérification de la Structure OAuth');

  const clientId = process.env.VITE_YOUTUBE_CLIENT_ID;
  const redirectUri = process.env.VITE_YOUTUBE_REDIRECT_URI;
  const appUrl = process.env.VITE_APP_URL;

  let isValid = true;

  // Vérifier Client ID
  if (clientId && clientId.endsWith('.apps.googleusercontent.com')) {
    success('Client ID - Format correct');
  } else {
    error('Client ID - Format incorrect (doit finir par .apps.googleusercontent.com)');
    isValid = false;
  }

  // Vérifier Redirect URI
  if (redirectUri && redirectUri.startsWith('https://')) {
    success('Redirect URI - Utilise HTTPS ✓');

    if (redirectUri.includes(CONFIG.domain)) {
      success(`Redirect URI - Pointe vers ${CONFIG.domain} ✓`);
    } else {
      warning(`Redirect URI - Ne pointe pas vers ${CONFIG.domain}`);
      info(`   URI actuelle: ${redirectUri}`);
    }
  } else {
    error('Redirect URI - Doit commencer par https://');
    isValid = false;
  }

  // Vérifier App URL
  if (appUrl && appUrl.startsWith('https://')) {
    success('App URL - Utilise HTTPS ✓');
  } else {
    error('App URL - Doit commencer par https://');
    isValid = false;
  }

  return isValid;
}

/**
 * 6. Résumé et recommandations
 */
function printSummary(results) {
  title('Résumé de la Vérification');

  const allChecksPass = Object.values(results).every(result => result);

  if (allChecksPass) {
    success('\n🎉 Toutes les vérifications sont passées avec succès !');
    info('\nProchaines étapes:');
    info('1. Vérifiez le domaine sur Google Search Console');
    info('2. Créez la vidéo de démo montrant le flux OAuth');
    info('3. Répondez à l\'email de Google avec:');
    info('   - Confirmation de la vérification du domaine');
    info('   - Lien vers la vidéo de démo');
    info('\n📄 Consultez: docs/YOUTUBE_OAUTH_VERIFICATION_GUIDE.md\n');
  } else {
    error('\n❌ Certaines vérifications ont échoué');
    warning('\nCorrigez les problèmes ci-dessus avant de soumettre à Google.');
    info('\nPour plus d\'aide, consultez:');
    info('- docs/YOUTUBE_OAUTH_VERIFICATION_GUIDE.md');
    info('- docs/oauth-verification-checklist.md\n');
  }
}

/**
 * Main
 */
async function main() {
  log('\n🔍 Vérification de la Configuration OAuth YouTube', 'bold');
  log(`Domaine: ${CONFIG.domain}\n`, 'blue');

  const results = {
    dns: await checkDNSVerification(),
    https: await checkHTTPS(),
    pages: await checkRequiredPages(),
    env: checkEnvironmentVariables(),
    oauthStructure: checkOAuthURLStructure()
  };

  printSummary(results);

  // Exit code
  const allPassed = Object.values(results).every(result => result);
  process.exit(allPassed ? 0 : 1);
}

// Run
main().catch(err => {
  error(`Erreur inattendue: ${err.message}`);
  process.exit(1);
});
