/**
 * Configuration Playwright pour les tests E2E
 *
 * TEST-006 à TEST-010: Tests E2E
 */

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Répertoire des tests
  testDir: './e2e',

  // Timeout global
  timeout: 30000,

  // Timeout pour les expects
  expect: {
    timeout: 5000,
  },

  // Exécution complète avant échec
  fullyParallel: true,

  // Nombre de retries en CI
  retries: process.env.CI ? 2 : 0,

  // Nombre de workers
  workers: process.env.CI ? 1 : undefined,

  // Reporter
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    process.env.CI ? ['github'] : ['list'],
  ],

  // Configuration partagée
  use: {
    // URL de base
    baseURL: 'http://localhost:5173',

    // Collecter les traces en cas d'échec
    trace: 'on-first-retry',

    // Screenshots en cas d'échec
    screenshot: 'only-on-failure',

    // Vidéos en cas d'échec
    video: 'on-first-retry',

    // Viewport par défaut
    viewport: { width: 1280, height: 720 },

    // Ignorer les erreurs HTTPS
    ignoreHTTPSErrors: true,
  },

  // Projets (navigateurs)
  projects: [
    // Desktop
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },

    // Mobile
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],

  // Serveur de développement
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },

  // Dossier de sortie
  outputDir: 'test-results/',
});
