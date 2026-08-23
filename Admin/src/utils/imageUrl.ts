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

  // If relative path like /images/...
  if (cleanUrl.startsWith('/images/')) {
    return `http://localhost:5000${cleanUrl}`;
  }

  if (cleanUrl.startsWith('/')) {
    return `http://localhost:5000${cleanUrl}`;
  }

  return `http://localhost:5000/images/${cleanUrl}`;
};
