import {
  IRoom,
  IPackage,
  IGalleryItem,
  IHotelSettings,
  IHomepageContent,
  IHotel,
  IEnquiry,
  IApiResponse,
} from '../types';
import { LocalStoreManager } from './storage';

interface FormattedApiError {
  field?: string;
  message: string;
}

/**
 * Pure HTTP Request Client for Real Backend REST API Communication.
 * Attaches configured Admin Authorization Bearer token & x-admin-key headers for protected routes.
 */
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T; success: boolean; message: string }> {
  const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL as string | undefined) || LocalStoreManager.getApiBaseUrl() || 'http://localhost:5000/api';
  const trimmedUrl = rawBaseUrl.trim().replace(/\/+$/, '');
  const baseUrl = trimmedUrl.endsWith('/api') || trimmedUrl.endsWith('/api/v1') ? trimmedUrl : `${trimmedUrl}/api`;

  const envApiKey = import.meta.env.VITE_ADMIN_API_KEY as string | undefined;
  const apiKey = envApiKey || LocalStoreManager.getAdminApiKey();

  const cleanEndpoint = endpoint.replace(/^\//, '');
  const url = `${baseUrl}/${cleanEndpoint}`;

  const isProtectedAdminRoute = cleanEndpoint.startsWith('admin') || options.method === 'POST' || options.method === 'PUT' || options.method === 'DELETE';

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(isProtectedAdminRoute && apiKey
      ? {
          Authorization: `Bearer ${apiKey}`,
          'x-admin-key': apiKey,
        }
      : {}),
    ...(options.headers as Record<string, string>),
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    const response = await fetch(url, {
      ...options,
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    let json: (IApiResponse<T> & { errors?: FormattedApiError[] }) | null = null;
    try {
      json = await response.json();
    } catch {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: Server returned non-JSON response`);
      }
    }

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error(
          'Unauthorized: Admin authorization key is missing or invalid. Check VITE_ADMIN_API_KEY.'
        );
      }

      if (json?.errors && Array.isArray(json.errors) && json.errors.length > 0) {
        const errorDetails = (json.errors as FormattedApiError[])
          .map((e) => (e && typeof e === 'object' && 'message' in e ? (e.field ? `${e.field}: ${e.message}` : String(e.message)) : String(e)))
          .join(', ');
        throw new Error(`Validation failed: ${errorDetails}`);
      }

      throw new Error(json?.message || `API Error: HTTP ${response.status}`);
    }

    return {
      data: (json?.data !== undefined ? json.data : json) as T,
      success: json?.success ?? true,
      message: json?.message || 'Success',
    };
  } catch (err: unknown) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(`Request timed out while connecting to ${url}`);
    }
    const errorMsg = err instanceof Error ? err.message : 'Network request failed';
    throw new Error(errorMsg);
  }
}

export const adminApi = {
  // ── Live Connection Tester ──
  async testBackendConnection(): Promise<{ success: boolean; message: string; latencyMs: number }> {
    const start = performance.now();
    try {
      const baseUrl = (import.meta.env.VITE_API_BASE_URL || LocalStoreManager.getApiBaseUrl() || 'http://localhost:5000/api').replace(/\/$/, '');
      const response = await fetch(`${baseUrl}/health`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      const end = performance.now();
      if (response.ok) {
        return {
          success: true,
          message: 'Connected to Namo Backend API successfully (Health OK)',
          latencyMs: Math.round(end - start),
        };
      }
      return {
        success: false,
        message: `Backend responded with HTTP status ${response.status}`,
        latencyMs: Math.round(end - start),
      };
    } catch (err) {
      return {
        success: false,
        message: err instanceof Error ? err.message : 'Unable to reach backend server',
        latencyMs: 0,
      };
    }
  },

  // ── Hotel Settings ──
  async getHotelSettings(): Promise<IHotelSettings> {
    const res = await apiRequest<IHotelSettings>('hotel-settings');
    return res.data;
  },

  async updateHotelSettings(data: Partial<IHotelSettings>): Promise<IHotelSettings> {
    const res = await apiRequest<IHotelSettings>('admin/hotel-settings', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  // ── Homepage Content ──
  async getHomepage(): Promise<IHomepageContent> {
    const res = await apiRequest<IHomepageContent>('homepage');
    return res.data;
  },

  async updateHomepage(data: Partial<IHomepageContent>): Promise<IHomepageContent> {
    const res = await apiRequest<IHomepageContent>('admin/homepage', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  // ── Rooms ──
  async getRooms(hotelSlug?: string): Promise<IRoom[]> {
    const query = hotelSlug ? `?hotel=${encodeURIComponent(hotelSlug)}` : '';
    const res = await apiRequest<IRoom[]>(`rooms${query}`);
    return Array.isArray(res.data) ? res.data : [];
  },

  async createRoom(data: Omit<IRoom, 'id'> | IRoom): Promise<IRoom> {
    const res = await apiRequest<IRoom>('admin/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async updateRoom(id: string, data: Partial<IRoom>): Promise<IRoom> {
    const res = await apiRequest<IRoom>(`admin/rooms/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async deleteRoom(id: string): Promise<boolean> {
    await apiRequest(`admin/rooms/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return true;
  },

  // ── Packages ──
  async getPackages(hotelSlug?: string): Promise<IPackage[]> {
    const query = hotelSlug ? `?hotel=${encodeURIComponent(hotelSlug)}` : '';
    const res = await apiRequest<IPackage[]>(`packages${query}`);
    return Array.isArray(res.data) ? res.data : [];
  },

  async createPackage(data: Omit<IPackage, 'id'> | IPackage): Promise<IPackage> {
    const res = await apiRequest<IPackage>('admin/packages', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async updatePackage(id: string, data: Partial<IPackage>): Promise<IPackage> {
    const res = await apiRequest<IPackage>(`admin/packages/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async deletePackage(id: string): Promise<boolean> {
    await apiRequest(`admin/packages/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return true;
  },

  // ── Gallery ──
  async getGallery(hotelSlug?: string, category?: string): Promise<IGalleryItem[]> {
    const params = new URLSearchParams();
    if (hotelSlug) params.append('hotel', hotelSlug);
    if (category && category !== 'all') params.append('category', category);
    const queryString = params.toString() ? `?${params.toString()}` : '';
    const res = await apiRequest<IGalleryItem[]>(`gallery${queryString}`);
    return Array.isArray(res.data) ? res.data : [];
  },

  async createGalleryItem(data: Omit<IGalleryItem, 'id'> | IGalleryItem): Promise<IGalleryItem> {
    const res = await apiRequest<IGalleryItem>('admin/gallery', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async updateGalleryItem(id: string, data: Partial<IGalleryItem>): Promise<IGalleryItem> {
    const res = await apiRequest<IGalleryItem>(`admin/gallery/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async deleteGalleryItem(id: string): Promise<boolean> {
    await apiRequest(`admin/gallery/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return true;
  },

  // ── Hotels (Multi-property Stays) ──
  async getHotels(): Promise<IHotel[]> {
    const res = await apiRequest<IHotel[]>('hotels');
    return Array.isArray(res.data) ? res.data : [];
  },

  async createHotel(data: IHotel): Promise<IHotel> {
    const res = await apiRequest<IHotel>('admin/hotels', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async updateHotel(slug: string, data: Partial<IHotel>): Promise<IHotel> {
    const res = await apiRequest<IHotel>(`admin/hotels/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async deleteHotel(slug: string): Promise<boolean> {
    await apiRequest(`admin/hotels/${encodeURIComponent(slug)}`, { method: 'DELETE' });
    return true;
  },

  // ── Enquiries / Booking Inquiries ──
  async getEnquiries(): Promise<IEnquiry[]> {
    try {
      const res = await apiRequest<IEnquiry[]>('admin/enquiries');
      return Array.isArray(res.data) ? res.data : [];
    } catch {
      return [];
    }
  },

  async updateEnquiry(id: string, data: Partial<IEnquiry>): Promise<IEnquiry> {
    const res = await apiRequest<IEnquiry>(`admin/enquiries/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  async deleteEnquiry(id: string): Promise<boolean> {
    await apiRequest(`admin/enquiries/${encodeURIComponent(id)}`, { method: 'DELETE' });
    return true;
  },

  // ── Image Upload ──
  async uploadImage(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64Data = reader.result as string;
          const res = await apiRequest<{ url: string; filename: string }>('admin/upload', {
            method: 'POST',
            body: JSON.stringify({
              image: base64Data,
              filename: file.name,
            }),
          });
          resolve(res.data.url);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (error) => reject(error);
      reader.readAsDataURL(file);
    });
  },
};
