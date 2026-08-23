import { LocalStoreManager } from '../services/storage';

export const getBackendHost = (): string => {
  const envUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || LocalStoreManager.getApiBaseUrl();
  if (envUrl && typeof envUrl === 'string') {
    try {
      const parsed = new URL(envUrl);
      return parsed.origin;
    } catch {
      const trimmed = envUrl.trim().replace(/\/+$/, '').replace(/\/api$/, '');
      if (trimmed.startsWith('http')) return trimmed;
    }
  }
  return 'http://localhost:5000';
};

/**
 * Helper to resolve project image paths into live absolute URLs
 * so the Admin panel renders the actual property photography instead of 404s.
 */
export const resolveImageUrl = (url?: string): string => {
  if (!url) return '/images/Home/super delux.png';

  const cleanUrl = url.trim();

  // If already absolute or base64 / blob
  if (
    cleanUrl.startsWith('http://') ||
    cleanUrl.startsWith('https://') ||
    cleanUrl.startsWith('data:') ||
    cleanUrl.startsWith('blob:')
  ) {
    return cleanUrl;
  }

  const backendHost = getBackendHost();

  // If relative path like /images/...
  if (cleanUrl.startsWith('/images/')) {
    return `${backendHost}${cleanUrl}`;
  }

  if (cleanUrl.startsWith('/')) {
    return `${backendHost}${cleanUrl}`;
  }

  return `${backendHost}/images/${cleanUrl}`;
};
