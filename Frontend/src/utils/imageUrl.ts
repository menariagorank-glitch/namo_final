/**
 * Helper to resolve image URLs on the public website.
 * - Handles base64 data URLs
 * - Handles external URLs (Unsplash, CDN)
 * - Handles uploaded images stored on the backend (/images/uploads/...)
 * - Handles static assets bundled in the frontend (/images/...)
 */
export const getBackendHost = (): string => {
  const envUrl = import.meta.env.VITE_API_URL as string | undefined;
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

export const resolveImageUrl = (url?: string, fallback = '/images/Home/super delux.png'): string => {
  if (!url) return fallback;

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

  // If this is an uploaded image from Admin, it lives on the backend
  if (cleanUrl.startsWith('/images/uploads/') || cleanUrl.startsWith('/uploads/')) {
    return `${backendHost}${cleanUrl.startsWith('/') ? cleanUrl : '/' + cleanUrl}`;
  }

  // If it's a bundled static frontend image (e.g. /images/kushal-bagh-palace.jpg)
  if (cleanUrl.startsWith('/images/')) {
    return cleanUrl;
  }

  if (cleanUrl.startsWith('/')) {
    return cleanUrl;
  }

  return `/images/${cleanUrl}`;
};
