import fs from 'fs';
import path from 'path';
import { IAppDataStore, IRoom, IPackage, IGalleryItem, IHotelSettings, IHomepageContent, IHotel, IEnquiry } from '../types/content.types.js';
import { SEED_DATA } from '../data/seedData.js';
import { logger } from '../utils/logger.js';

class JsonStore {
  private dataDir: string;
  private filePath: string;
  private memoryStore: IAppDataStore;
  private initialized = false;

  constructor() {
    this.dataDir = path.resolve(process.cwd(), 'data');
    this.filePath = path.join(this.dataDir, 'store.json');
    // Start with a clone of seed data
    this.memoryStore = JSON.parse(JSON.stringify(SEED_DATA));
  }

  public async init(): Promise<void> {
    if (this.initialized) return;

    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }

      if (fs.existsSync(this.filePath)) {
        const rawContent = fs.readFileSync(this.filePath, 'utf-8');
        const parsed = JSON.parse(rawContent) as Partial<IAppDataStore>;
        
        // Merge with default seed structure to ensure no missing keys
        this.memoryStore = {
          hotelSettings: parsed.hotelSettings || SEED_DATA.hotelSettings,
          homepage: parsed.homepage || SEED_DATA.homepage,
          rooms: parsed.rooms && parsed.rooms.length > 0 ? parsed.rooms : SEED_DATA.rooms,
          packages: parsed.packages && parsed.packages.length > 0 ? parsed.packages : SEED_DATA.packages,
          gallery: parsed.gallery && parsed.gallery.length > 0 ? parsed.gallery : SEED_DATA.gallery,
          hotels: parsed.hotels && parsed.hotels.length > 0 ? parsed.hotels : SEED_DATA.hotels,
          enquiries: parsed.enquiries && Array.isArray(parsed.enquiries) ? parsed.enquiries : (SEED_DATA.enquiries || []),
        };
        logger.info(`💾 Content store loaded from ${this.filePath}`);
      } else {
        this.memoryStore = JSON.parse(JSON.stringify(SEED_DATA));
        fs.writeFileSync(this.filePath, JSON.stringify(this.memoryStore, null, 2), 'utf-8');
        logger.info(`✨ Initialized content store with default seed at ${this.filePath}`);
      }
    } catch (error) {
      logger.error('⚠️ Failed to read store file from disk, using in-memory store:', error);
      this.memoryStore = JSON.parse(JSON.stringify(SEED_DATA));
    }

    this.initialized = true;
  }

  private async persist(): Promise<void> {
    try {
      if (!fs.existsSync(this.dataDir)) {
        fs.mkdirSync(this.dataDir, { recursive: true });
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.memoryStore, null, 2), 'utf-8');
    } catch (error) {
      logger.error('❌ Error persisting store to disk:', error);
    }
  }

  // ── Hotel Settings ──
  public async getHotelSettings(): Promise<IHotelSettings> {
    await this.init();
    return JSON.parse(JSON.stringify(this.memoryStore.hotelSettings));
  }

  public async updateHotelSettings(update: Partial<IHotelSettings>): Promise<IHotelSettings> {
    await this.init();
    this.memoryStore.hotelSettings = {
      ...this.memoryStore.hotelSettings,
      ...update,
      socialLinks: {
        ...this.memoryStore.hotelSettings.socialLinks,
        ...(update.socialLinks || {}),
      },
    };
    await this.persist();
    return this.getHotelSettings();
  }

  // ── Homepage Content ──
  public async getHomepageContent(): Promise<IHomepageContent> {
    await this.init();
    return JSON.parse(JSON.stringify(this.memoryStore.homepage));
  }

  public async updateHomepageContent(update: Partial<IHomepageContent>): Promise<IHomepageContent> {
    await this.init();
    this.memoryStore.homepage = {
      ...this.memoryStore.homepage,
      ...update,
    };
    await this.persist();
    return this.getHomepageContent();
  }

  // ── Rooms ──
  public async getRooms(hotelSlug?: string): Promise<IRoom[]> {
    await this.init();
    let rooms = this.memoryStore.rooms;
    if (hotelSlug) {
      rooms = rooms.filter((r) => r.hotelSlug.toLowerCase() === hotelSlug.toLowerCase());
    }
    return JSON.parse(JSON.stringify(rooms));
  }

  public async getRoomByIdOrSlug(idOrSlug: string): Promise<IRoom | null> {
    await this.init();
    const query = idOrSlug.toLowerCase();
    const room = this.memoryStore.rooms.find(
      (r) => r.id.toLowerCase() === query || r.slug.toLowerCase() === query
    );
    return room ? JSON.parse(JSON.stringify(room)) : null;
  }

  public async createRoom(roomData: Omit<IRoom, 'id'> & { id?: string }): Promise<IRoom> {
    await this.init();
    const id = roomData.id || `room-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newRoom: IRoom = {
      ...roomData,
      id,
      slug: roomData.slug || id,
      currency: roomData.currency || 'INR',
      images: roomData.images || [],
      amenities: roomData.amenities || [],
      maxGuests: roomData.maxGuests || 2,
      bedType: roomData.bedType || 'King Bed',
      size: roomData.size || '350 sq.ft',
      status: roomData.status || 'available',
    };

    this.memoryStore.rooms.push(newRoom);
    this.syncHotelNestedCollections();
    await this.persist();
    return newRoom;
  }

  public async updateRoom(idOrSlug: string, update: Partial<IRoom>): Promise<IRoom | null> {
    await this.init();
    const query = idOrSlug.toLowerCase();
    const index = this.memoryStore.rooms.findIndex(
      (r) => r.id.toLowerCase() === query || r.slug.toLowerCase() === query
    );

    if (index === -1) return null;

    this.memoryStore.rooms[index] = {
      ...this.memoryStore.rooms[index],
      ...update,
      id: this.memoryStore.rooms[index].id, // Prevent ID override
    };

    this.syncHotelNestedCollections();
    await this.persist();
    return JSON.parse(JSON.stringify(this.memoryStore.rooms[index]));
  }

  public async deleteRoom(idOrSlug: string): Promise<boolean> {
    await this.init();
    const query = idOrSlug.toLowerCase();
    const initialLen = this.memoryStore.rooms.length;
    this.memoryStore.rooms = this.memoryStore.rooms.filter(
      (r) => r.id.toLowerCase() !== query && r.slug.toLowerCase() !== query
    );

    if (this.memoryStore.rooms.length !== initialLen) {
      this.syncHotelNestedCollections();
      await this.persist();
      return true;
    }
    return false;
  }

  // Helper to keep hotel.rooms and hotel.gallery in sync with top-level collections
  private syncHotelNestedCollections(): void {
    if (!this.memoryStore.hotels) return;
    this.memoryStore.hotels.forEach((hotel) => {
      hotel.rooms = this.memoryStore.rooms.filter(
        (r) => r.hotelSlug.toLowerCase() === hotel.slug.toLowerCase()
      );
      hotel.gallery = this.memoryStore.gallery.filter(
        (g) => g.hotelSlug && g.hotelSlug.toLowerCase() === hotel.slug.toLowerCase()
      );
    });
  }

  // ── Packages ──
  public async getPackages(hotelSlug?: string): Promise<IPackage[]> {
    await this.init();
    let packages = this.memoryStore.packages;
    if (hotelSlug) {
      packages = packages.filter((p) => p.hotelSlug?.toLowerCase() === hotelSlug.toLowerCase());
    }
    return JSON.parse(JSON.stringify(packages));
  }

  public async getPackageByIdOrSlug(idOrSlug: string): Promise<IPackage | null> {
    await this.init();
    const query = idOrSlug.toLowerCase();
    const pkg = this.memoryStore.packages.find(
      (p) => p.id.toLowerCase() === query || p.slug.toLowerCase() === query
    );
    return pkg ? JSON.parse(JSON.stringify(pkg)) : null;
  }

  public async createPackage(pkgData: Omit<IPackage, 'id'> & { id?: string }): Promise<IPackage> {
    await this.init();
    const id = pkgData.id || `pkg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newPkg: IPackage = {
      ...pkgData,
      id,
      slug: pkgData.slug || id,
      currency: pkgData.currency || 'INR',
      includedItems: pkgData.includedItems || [],
      duration: pkgData.duration || '3 Days / 2 Nights',
      status: pkgData.status || 'active',
      featured: !!pkgData.featured,
    };

    this.memoryStore.packages.push(newPkg);
    await this.persist();
    return newPkg;
  }

  public async updatePackage(idOrSlug: string, update: Partial<IPackage>): Promise<IPackage | null> {
    await this.init();
    const query = idOrSlug.toLowerCase();
    const index = this.memoryStore.packages.findIndex(
      (p) => p.id.toLowerCase() === query || p.slug.toLowerCase() === query
    );

    if (index === -1) return null;

    this.memoryStore.packages[index] = {
      ...this.memoryStore.packages[index],
      ...update,
      id: this.memoryStore.packages[index].id,
    };

    await this.persist();
    return JSON.parse(JSON.stringify(this.memoryStore.packages[index]));
  }

  public async deletePackage(idOrSlug: string): Promise<boolean> {
    await this.init();
    const query = idOrSlug.toLowerCase();
    const initialLen = this.memoryStore.packages.length;
    this.memoryStore.packages = this.memoryStore.packages.filter(
      (p) => p.id.toLowerCase() !== query && p.slug.toLowerCase() !== query
    );

    if (this.memoryStore.packages.length !== initialLen) {
      await this.persist();
      return true;
    }
    return false;
  }

  // ── Gallery ──
  public async getGallery(hotelSlug?: string, category?: string): Promise<IGalleryItem[]> {
    await this.init();
    let gallery = this.memoryStore.gallery;
    if (hotelSlug) {
      gallery = gallery.filter((g) => g.hotelSlug?.toLowerCase() === hotelSlug.toLowerCase());
    }
    if (category && category.toLowerCase() !== 'all') {
      gallery = gallery.filter((g) => g.category?.toLowerCase() === category.toLowerCase());
    }
    return JSON.parse(JSON.stringify(gallery));
  }

  public async getGalleryItemById(id: string): Promise<IGalleryItem | null> {
    await this.init();
    const item = this.memoryStore.gallery.find((g) => g.id.toLowerCase() === id.toLowerCase());
    return item ? JSON.parse(JSON.stringify(item)) : null;
  }

  public async createGalleryItem(itemData: Omit<IGalleryItem, 'id'> & { id?: string }): Promise<IGalleryItem> {
    await this.init();
    const id = itemData.id || `gal-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newItem: IGalleryItem = {
      ...itemData,
      id,
    };

    this.memoryStore.gallery.push(newItem);
    this.syncHotelNestedCollections();
    await this.persist();
    return newItem;
  }

  public async updateGalleryItem(id: string, update: Partial<IGalleryItem>): Promise<IGalleryItem | null> {
    await this.init();
    const index = this.memoryStore.gallery.findIndex((g) => g.id.toLowerCase() === id.toLowerCase());
    if (index === -1) return null;

    this.memoryStore.gallery[index] = {
      ...this.memoryStore.gallery[index],
      ...update,
      id: this.memoryStore.gallery[index].id,
    };

    this.syncHotelNestedCollections();
    await this.persist();
    return JSON.parse(JSON.stringify(this.memoryStore.gallery[index]));
  }

  public async deleteGalleryItem(id: string): Promise<boolean> {
    await this.init();
    const initialLen = this.memoryStore.gallery.length;
    this.memoryStore.gallery = this.memoryStore.gallery.filter((g) => g.id.toLowerCase() !== id.toLowerCase());

    if (this.memoryStore.gallery.length !== initialLen) {
      this.syncHotelNestedCollections();
      await this.persist();
      return true;
    }
    return false;
  }

  // ── Hotels ──
  public async getHotels(): Promise<IHotel[]> {
    await this.init();
    this.syncHotelNestedCollections();
    return JSON.parse(JSON.stringify(this.memoryStore.hotels));
  }

  public async getHotelBySlug(slug: string): Promise<IHotel | null> {
    await this.init();
    this.syncHotelNestedCollections();
    const query = slug.toLowerCase();
    const hotel = this.memoryStore.hotels.find((h) => h.slug.toLowerCase() === query);
    return hotel ? JSON.parse(JSON.stringify(hotel)) : null;
  }

  public async createHotel(hotelData: IHotel): Promise<IHotel> {
    await this.init();
    const exists = this.memoryStore.hotels.some((h) => h.slug.toLowerCase() === hotelData.slug.toLowerCase());
    if (exists) {
      throw new Error(`Hotel with slug '${hotelData.slug}' already exists`);
    }

    this.memoryStore.hotels.push(hotelData);
    this.syncHotelNestedCollections();
    await this.persist();
    return hotelData;
  }

  public async updateHotel(slug: string, update: Partial<IHotel>): Promise<IHotel | null> {
    await this.init();
    const query = slug.toLowerCase();
    const index = this.memoryStore.hotels.findIndex((h) => h.slug.toLowerCase() === query);
    if (index === -1) return null;

    this.memoryStore.hotels[index] = {
      ...this.memoryStore.hotels[index],
      ...update,
      slug: this.memoryStore.hotels[index].slug,
    };

    this.syncHotelNestedCollections();
    await this.persist();
    return JSON.parse(JSON.stringify(this.memoryStore.hotels[index]));
  }

  public async deleteHotel(slug: string): Promise<boolean> {
    await this.init();
    const query = slug.toLowerCase();
    const initialLen = this.memoryStore.hotels.length;
    this.memoryStore.hotels = this.memoryStore.hotels.filter((h) => h.slug.toLowerCase() !== query);

    if (this.memoryStore.hotels.length !== initialLen) {
      await this.persist();
      return true;
    }
    return false;
  }

  // ── Enquiries / Guest Inquiries ──
  public async getEnquiries(): Promise<IEnquiry[]> {
    await this.init();
    const list = this.memoryStore.enquiries || [];
    // Return sorted newest first
    return JSON.parse(JSON.stringify(list)).sort((a: IEnquiry, b: IEnquiry) => {
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
  }

  public async createEnquiry(
    enquiryData: Omit<IEnquiry, 'id' | 'createdAt' | 'status'> & Partial<IEnquiry>
  ): Promise<IEnquiry> {
    await this.init();
    if (!this.memoryStore.enquiries) {
      this.memoryStore.enquiries = [];
    }

    const newEnquiry: IEnquiry = {
      id: enquiryData.id || `enq-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: enquiryData.name || 'Anonymous Guest',
      email: enquiryData.email || '',
      phone: enquiryData.phone || '',
      destination: enquiryData.destination,
      hotel: enquiryData.hotel,
      hotelSlug: enquiryData.hotelSlug,
      checkIn: enquiryData.checkIn,
      checkOut: enquiryData.checkOut,
      guests: enquiryData.guests || 1,
      interests: enquiryData.interests || [],
      selectedItem: enquiryData.selectedItem,
      message: enquiryData.message || '',
      source: enquiryData.source || 'Hotel Website',
      status: enquiryData.status || 'new',
      createdAt: enquiryData.createdAt || new Date().toISOString(),
      notes: enquiryData.notes,
    };

    this.memoryStore.enquiries.unshift(newEnquiry);
    await this.persist();
    logger.info(`📩 New guest inquiry saved into database: ${newEnquiry.id} (${newEnquiry.name})`);
    return newEnquiry;
  }

  public async updateEnquiry(id: string, update: Partial<IEnquiry>): Promise<IEnquiry | null> {
    await this.init();
    if (!this.memoryStore.enquiries) return null;
    const index = this.memoryStore.enquiries.findIndex((e) => e.id === id);
    if (index === -1) return null;

    this.memoryStore.enquiries[index] = {
      ...this.memoryStore.enquiries[index],
      ...update,
      id: this.memoryStore.enquiries[index].id,
    };

    await this.persist();
    return JSON.parse(JSON.stringify(this.memoryStore.enquiries[index]));
  }

  public async deleteEnquiry(id: string): Promise<boolean> {
    await this.init();
    if (!this.memoryStore.enquiries) return false;
    const initialLen = this.memoryStore.enquiries.length;
    this.memoryStore.enquiries = this.memoryStore.enquiries.filter((e) => e.id !== id);

    if (this.memoryStore.enquiries.length !== initialLen) {
      await this.persist();
      return true;
    }
    return false;
  }
}

export const jsonStore = new JsonStore();
