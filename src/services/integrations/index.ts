/**
 * Integrations Services - Index
 *
 * Export centralisé des services d'intégration
 *
 * INT-001: Canva
 * INT-002: Google Drive / Dropbox
 * INT-003: Unsplash / Pexels
 * INT-004: Zapier / Make
 */

// Canva
export { canvaIntegration } from './CanvaIntegration';
export type { CanvaDesign, CanvaConfig, CanvaDesignType } from './CanvaIntegration';

// Cloud Storage
export { cloudStorageIntegration } from './CloudStorageIntegration';
export type {
  CloudProvider,
  CloudFile,
  CloudAuth,
  CloudStorageConfig,
} from './CloudStorageIntegration';

// Stock Images
export { stockImagesIntegration } from './StockImagesIntegration';
export type {
  StockProvider,
  StockImage,
  StockSearchParams,
  StockSearchResult,
  StockConfig,
} from './StockImagesIntegration';

// Automations
export { automationIntegration } from './AutomationIntegration';
export type {
  AutomationProvider,
  WebhookEvent,
  WebhookEventType,
  WebhookSubscription,
  AutomationAction,
  AutomationParameter,
} from './AutomationIntegration';
