import {
  Hotel,
  Room,
  Package,
  GalleryImage,
  HotelSettings,
  HomepageContent,
  ApiResponse,
} from '../types/hotel';
import {
  HOTELS_DATA,
  DEFAULT_SETTINGS,
  DEFAULT_HOMEPAGE,
  PACKAGES_DATA,
} from '../data/hotels';

const getApiBaseUrl = (): string => {
  const raw = (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:5000/api';
  const trimmed = raw.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') || trimmed.endsWith('/api/v1') ? trimmed : `${trimmed}/api`;
};

async function safeFetch<T>(
  endpoint: string,
  fallbackData: T
): Promise<{ data: T; isFallback: boolean; error?: string }> {
  try {
    const baseUrl = getApiBaseUrl();
    const url = `${baseUrl}/${endpoint.replace(/^\//, '')}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20000);

    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      return {
        data: fallbackData,
        isFallback: true,
        error: `Server responded with status ${response.status}`,
      };
    }

    const json: ApiResponse<T> = await response.json();
    if (json && json.success && json.data !== undefined) {
      return {
        data: json.data,
        isFallback: false,
      };
    }

    return {
      data: fallbackData,
      isFallback: true,
      error: json?.message || 'Invalid response shape',
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Network error';
    return {
      data: fallbackData,
      isFallback: true,
      error: message,
    };
  }
}

export const api = {
  // ── Hotel Settings ──
  async getHotelSettings(): Promise<{ data: HotelSettings; isFallback: boolean; error?: string }> {
    return safeFetch<HotelSettings>('hotel-settings', DEFAULT_SETTINGS);
  },

  // ── Homepage Content ──
  async getHomepageContent(): Promise<{ data: HomepageContent; isFallback: boolean; error?: string }> {
    return safeFetch<HomepageContent>('homepage', DEFAULT_HOMEPAGE);
  },

  // ── Hotels ──
  async getHotels(): Promise<{ data: Hotel[]; isFallback: boolean; error?: string }> {
    return safeFetch<Hotel[]>('hotels', HOTELS_DATA);
  },

  async getHotelBySlug(slug: string): Promise<{ data: Hotel | null; isFallback: boolean; error?: string }> {
    const defaultHotel = HOTELS_DATA.find((h) => h.slug === slug) || null;
    const result = await safeFetch<Hotel>(`hotels/${slug}`, defaultHotel as Hotel);
    return {
      data: result.data || defaultHotel,
      isFallback: result.isFallback,
      error: result.error,
    };
  },

  // ── Rooms ──
  async getRooms(hotelSlug?: string): Promise<{ data: Room[]; isFallback: boolean; error?: string }> {
    let fallbackRooms: Room[] = [];
    HOTELS_DATA.forEach((h) => {
      if (!hotelSlug || h.slug === hotelSlug) {
        fallbackRooms = fallbackRooms.concat(h.rooms);
      }
    });
    const endpoint = hotelSlug ? `rooms?hotel=${encodeURIComponent(hotelSlug)}` : 'rooms';
    return safeFetch<Room[]>(endpoint, fallbackRooms);
  },

  async getRoomByIdOrSlug(idOrSlug: string): Promise<{ data: Room | null; isFallback: boolean; error?: string }> {
    let fallbackRoom: Room | null = null;
    for (const h of HOTELS_DATA) {
      const match = h.rooms.find((r) => r.id === idOrSlug || r.slug === idOrSlug);
      if (match) {
        fallbackRoom = match;
        break;
      }
    }
    const result = await safeFetch<Room>(`rooms/${idOrSlug}`, fallbackRoom as Room);
    return {
      data: result.data || fallbackRoom,
      isFallback: result.isFallback,
      error: result.error,
    };
  },

  // ── Packages ──
  async getPackages(hotelSlug?: string): Promise<{ data: Package[]; isFallback: boolean; error?: string }> {
    let fallbackPackages = PACKAGES_DATA;
    if (hotelSlug) {
      fallbackPackages = fallbackPackages.filter((p) => p.hotelSlug === hotelSlug);
    }
    const endpoint = hotelSlug ? `packages?hotel=${encodeURIComponent(hotelSlug)}` : 'packages';
    return safeFetch<Package[]>(endpoint, fallbackPackages);
  },

  // ── Gallery ──
  async getGallery(hotelSlug?: string, category?: string): Promise<{ data: GalleryImage[]; isFallback: boolean; error?: string }> {
    let fallbackGallery: GalleryImage[] = [];
    HOTELS_DATA.forEach((h) => {
      if (!hotelSlug || h.slug === hotelSlug) {
        fallbackGallery = fallbackGallery.concat(h.gallery);
      }
    });
    let endpoint = 'gallery';
    const params = new URLSearchParams();
    if (hotelSlug) params.append('hotel', hotelSlug);
    if (category) params.append('category', category);
    if (params.toString()) endpoint += `?${params.toString()}`;

    return safeFetch<GalleryImage[]>(endpoint, fallbackGallery);
  },
};
