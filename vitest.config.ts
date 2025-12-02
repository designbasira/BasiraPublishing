/**
 * Configuration Vitest pour les tests unitaires
 *
 * TEST-001 à TEST-005: Tests unitaires
 */

import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react-swc';
import { resolve } from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    // Environnement de test
    environment: 'jsdom',

    // Fichiers de setup
    setupFiles: ['./src/test/setup.ts'],

    // Patterns de fichiers de test
    include: ['src/**/*.{test,spec}.{js,ts,jsx,tsx}'],

    // Exclure
    exclude: ['node_modules', 'dist', '.git', '.cache'],

    // Couverture de code
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      reportsDirectory: './coverage',
      include: ['src/**/*.{ts,tsx}'],
      exclude: [
        'src/**/*.d.ts',
        'src/**/*.test.{ts,tsx}',
        'src/**/*.spec.{ts,tsx}',
        'src/test/**/*',
        'src/types/**/*',
      ],
      thresholds: {
        lines: 60,
        functions: 60,
        branches: 60,
        statements: 60,
      },
    },

    // Globals pour éviter les imports
    globals: true,

    // CSS
    css: true,

    // Timeout pour les tests
    testTimeout: 10000,

    // Reporter
    reporters: ['verbose'],

    // Mock des modules
    deps: {
      inline: ['motion'],
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, './src'),
    },
  },
});
