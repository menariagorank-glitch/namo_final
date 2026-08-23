export interface Room {
  id: string;
  name: string;
  slug?: string;
  hotelSlug?: string;
  price?: number;
  originalPrice?: number;
  currency?: string;
  hidePrice?: boolean;
  description: string;
  image: string;
  images?: string[];
  tags: string[];
  amenities?: string[];
  maxGuests?: number;
  bedType?: string;
  size?: string;
  countBadge?: string;
  badge?: string;
  status?: 'available' | 'booked' | 'maintenance';
}

export interface Package {
  id: string;
  title: string;
  slug: string;
  hotelSlug?: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  hidePrice?: boolean;
  description: string;
  includedItems: string[];
  image: string;
  duration?: string;
  status: 'active' | 'inactive';
  featured?: boolean;
}

export interface Amenity {
  icon: string;
  title: string;
  description: string;
}

export interface GalleryImage {
  id: string;
  url: string;
  alt: string;
  title?: string;
  category?: string;
  hotelSlug?: string;
  caption?: string;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  avatar: string;
  stars: number;
  text: string;
  hotelSlug?: string;
}

export interface Hotel {
  slug: string;
  name: string;
  tagline: string;
  propertyType: string;
  propertyTypeIcon: string;
  location: string;
  city: string;
  heroImage: string;
  aboutImage: string;
  badge?: string;
  address: string;
  landmark?: string;
  phone: string;
  email: string;
  mapEmbedUrl: string;
  shortDescription: string;
  fullDescription: string[];
  highlights: string[];
  rooms: Room[];
  amenities: Amenity[];
  gallery: GalleryImage[];
  testimonials?: Testimonial[];
  hideRoomPrices?: boolean;
}

export interface Experience {
  id: string;
  category: string;
  title: string;
  description: string;
  image: string;
  icon: string;
  reverse?: boolean;
}

export interface Destination {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface HeroSlide {
  id: number | string;
  image: string;
  alt: string;
  location: string;
  sub: string;
  link?: string;
}

export interface PortfolioStat {
  value: string;
  label: string;
}

export interface HotelSettings {
  hotelName: string;
  brandTagline: string;
  phone: string;
  email: string;
  address: string;
  whatsAppNumber: string;
  websiteUrl: string;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
    whatsapp?: string;
  };
  mapEmbedUrl?: string;
  checkInTime?: string;
  checkOutTime?: string;
  hideRoomPrices?: boolean;
  priceOnRequestText?: string;
}

export interface HomepageContent {
  heroTitle: string;
  heroSubtitle: string;
  heroSlides: HeroSlide[];
  aboutHeading: string;
  aboutKicker: string;
  aboutText: string[];
  aboutImage: string;
  portfolioStats: PortfolioStat[];
  featuredRoomIds?: string[];
  featuredPackageIds?: string[];
  experiences: Experience[];
  destinations: Destination[];
  testimonials: Testimonial[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown[];
}
