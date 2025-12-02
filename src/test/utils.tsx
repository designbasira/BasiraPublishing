/**
 * Utilitaires de test
 *
 * TEST-002: Helpers pour les tests
 */

import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider } from '../contexts/ThemeContext';

/**
 * Wrapper avec tous les providers nécessaires
 */
interface AllProvidersProps {
  children: React.ReactNode;
}

const AllProviders: React.FC<AllProvidersProps> = ({ children }) => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        {children}
      </ThemeProvider>
    </BrowserRouter>
  );
};

/**
 * Fonction render personnalisée avec providers
 */
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllProviders, ...options });

/**
 * Créer un mock de Supabase User
 */
export const createMockUser = (overrides = {}) => ({
  id: 'test-user-id',
  email: 'test@example.com',
  user_metadata: {
    first_name: 'Test',
    last_name: 'User',
  },
  app_metadata: {},
  aud: 'authenticated',
  created_at: new Date().toISOString(),
  ...overrides,
});

/**
 * Créer un mock de post
 */
export const createMockPost = (overrides = {}) => ({
  id: 'test-post-id',
  content: 'Test post content',
  platforms: ['instagram', 'facebook'],
  status: 'draft',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  user_id: 'test-user-id',
  ...overrides,
});

/**
 * Créer un mock de compte social
 */
export const createMockSocialAccount = (overrides = {}) => ({
  id: 'test-account-id',
  platform: 'instagram',
  platform_user_id: 'insta-123',
  username: 'testuser',
  display_name: 'Test User',
  profile_picture_url: 'https://example.com/avatar.jpg',
  access_token: 'mock-access-token',
  refresh_token: 'mock-refresh-token',
  token_expires_at: new Date(Date.now() + 3600000).toISOString(),
  is_connected: true,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  user_id: 'test-user-id',
  ...overrides,
});

/**
 * Créer un mock de média
 */
export const createMockMedia = (overrides = {}) => ({
  id: 'test-media-id',
  file_name: 'test-image.jpg',
  file_type: 'image/jpeg',
  file_size: 1024000,
  url: 'https://example.com/test-image.jpg',
  thumbnail_url: 'https://example.com/test-image-thumb.jpg',
  width: 1080,
  height: 1080,
  created_at: new Date().toISOString(),
  user_id: 'test-user-id',
  ...overrides,
});

/**
 * Attendre un certain temps (pour les tests async)
 */
export const waitFor = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Mock de réponse fetch réussie
 */
export const mockFetchSuccess = (data: any) => {
  return vi.fn().mockResolvedValue({
    ok: true,
    json: vi.fn().mockResolvedValue(data),
    text: vi.fn().mockResolvedValue(JSON.stringify(data)),
    blob: vi.fn().mockResolvedValue(new Blob()),
    headers: new Headers(),
  });
};

/**
 * Mock de réponse fetch en erreur
 */
export const mockFetchError = (status: number, message: string) => {
  return vi.fn().mockResolvedValue({
    ok: false,
    status,
    statusText: message,
    json: vi.fn().mockResolvedValue({ error: message }),
  });
};

// Réexporter tout de @testing-library/react
export * from '@testing-library/react';
export { customRender as render };
