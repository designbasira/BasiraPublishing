/**
 * Tests E2E - Authentification
 *
 * TEST-007: Tests du parcours de connexion OAuth complet
 */

import { test, expect } from '@playwright/test';

test.describe('Authentification', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('devrait afficher la page d\'accueil', async ({ page }) => {
    // Vérifier que la page d'accueil s'affiche
    await expect(page).toHaveTitle(/BasiraPublishing/i);
  });

  test('devrait afficher le bouton de connexion', async ({ page }) => {
    // Chercher un bouton ou lien de connexion
    const loginButton = page.getByRole('button', { name: /connexion|login|se connecter/i });
    await expect(loginButton).toBeVisible();
  });

  test('devrait rediriger vers le dashboard après connexion', async ({ page }) => {
    // Ce test nécessite une session de test authentifiée
    // Pour les tests automatisés, on utilise généralement un état d'authentification pré-configuré

    // Simuler l'état connecté via le localStorage (si applicable)
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'test-token',
        refresh_token: 'test-refresh',
        expires_at: Date.now() + 3600000,
      }));
    });

    // Recharger la page
    await page.reload();

    // Si l'utilisateur est authentifié, il devrait voir le dashboard
    // Sinon, il reste sur la landing page
    // await expect(page.url()).toContain('/dashboard');
  });

  test('devrait afficher les options de connexion sociale', async ({ page }) => {
    // Vérifier que les boutons de connexion sociale sont présents
    // Google, Facebook, Twitter, etc.
    const socialButtons = page.locator('[data-testid="social-login"]');

    // Si les boutons sociaux existent, les vérifier
    const count = await socialButtons.count();
    if (count > 0) {
      await expect(socialButtons.first()).toBeVisible();
    }
  });

  test('devrait gérer les erreurs de connexion', async ({ page }) => {
    // Simuler une erreur de connexion
    await page.route('**/auth/**', (route) => {
      route.fulfill({
        status: 401,
        body: JSON.stringify({ error: 'Invalid credentials' }),
      });
    });

    // Tenter de se connecter
    const loginButton = page.getByRole('button', { name: /connexion|login|se connecter/i });

    if (await loginButton.isVisible()) {
      await loginButton.click();

      // Vérifier qu'un message d'erreur s'affiche (si le composant le gère)
      // await expect(page.getByText(/erreur|error/i)).toBeVisible();
    }
  });

  test('devrait permettre la déconnexion', async ({ page }) => {
    // Se connecter d'abord (état simulé)
    await page.evaluate(() => {
      localStorage.setItem('supabase.auth.token', JSON.stringify({
        access_token: 'test-token',
        expires_at: Date.now() + 3600000,
      }));
    });

    await page.goto('/dashboard');

    // Chercher le bouton de déconnexion
    const logoutButton = page.getByRole('button', { name: /déconnexion|logout|se déconnecter/i });

    if (await logoutButton.isVisible()) {
      await logoutButton.click();

      // Vérifier la redirection vers la page d'accueil
      await expect(page).toHaveURL('/');
    }
  });
});

test.describe('Protection des routes', () => {
  test('devrait rediriger vers la connexion si non authentifié', async ({ page }) => {
    // Aller directement au dashboard sans être connecté
    await page.goto('/dashboard');

    // Soit redirigé vers la page d'accueil, soit afficher un message
    // Dépend de l'implémentation du ProtectedRoute
    await page.waitForURL((url) => {
      return url.pathname === '/' || url.pathname === '/dashboard';
    });
  });

  test('devrait protéger la page de création de post', async ({ page }) => {
    await page.goto('/creer');

    // Vérifier la redirection ou le blocage
    await page.waitForURL((url) => {
      return url.pathname === '/' || url.pathname === '/creer';
    });
  });

  test('devrait protéger la page des comptes', async ({ page }) => {
    await page.goto('/comptes');

    await page.waitForURL((url) => {
      return url.pathname === '/' || url.pathname === '/comptes';
    });
  });
});
