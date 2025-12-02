/**
 * Media Services - Index
 *
 * Export centralisé de tous les services médias
 */

// Services
export { ImageResizeService, PLATFORM_IMAGE_SPECS } from './ImageResizeService';
export type {
  PlatformImageSpec,
  ResizeOptions,
  ResizedImage,
} from './ImageResizeService';

export { VideoConversionService, PLATFORM_VIDEO_SPECS } from './VideoConversionService';
export type {
  PlatformVideoSpec,
  VideoMetadata,
  VideoValidationResult,
  ConversionProgress,
} from './VideoConversionService';

export { MediaLibraryService } from './MediaLibraryService';
export type {
  MediaFile,
  MediaFolder,
  MediaStats,
  UploadOptions,
  SearchOptions,
} from './MediaLibraryService';
