/**
 * Storage helper for administrative configuration and authentication session persistence.
 * Note: Real content data (rooms, packages, gallery, hotels, settings, homepage) is NEVER stored in localStorage;
 * it is always fetched and persisted via live Express backend REST APIs.
 */

const API_BASE_URL_KEY = 'namo_admin_api_base_url';
const ADMIN_KEY_STORAGE = 'namo_admin_api_key';
const AUTH_STORAGE_KEY = 'namo_admin_auth_session';

export class LocalStoreManager {
  // ── API Configuration ──
  public static getApiBaseUrl(): string {
    return (
      localStorage.getItem(API_BASE_URL_KEY) ||
      (import.meta.env.VITE_API_BASE_URL as string) ||
      'http://localhost:5000/api'
    );
  }

  public static setApiBaseUrl(url: string): void {
    localStorage.setItem(API_BASE_URL_KEY, url);
  }

  public static getAdminApiKey(): string {
    return (
      localStorage.getItem(ADMIN_KEY_STORAGE) ||
      (import.meta.env.VITE_ADMIN_API_KEY as string) ||
      ''
    );
  }

  public static setAdminApiKey(key: string): void {
    localStorage.setItem(ADMIN_KEY_STORAGE, key);
  }

  // ── Authentication Session ──
  public static getAuthSession(): { user: any; token: string } | null {
    try {
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }

  public static saveAuthSession(session: { user: any; token: string }): void {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
    } catch (err) {
      console.error('Failed to persist auth session', err);
    }
  }

  public static clearAuthSession(): void {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  }
}
