export interface IRoom {
  id: string;
  name: string;
  slug: string;
  hotelSlug: string;
  price: number;
  originalPrice?: number;
  currency?: string;
  hidePrice?: boolean;
  description: string;
  images: string[];
  amenities: string[];
  maxGuests: number;
  bedType: string;
  size: string;
  countBadge?: string;
  badge?: string;
  status: 'available' | 'booked' | 'maintenance';
}

export interface IPackage {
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

export interface IGalleryItem {
  id: string;
  url: string;
  title: string;
  alt: string;
  category?: string;
  hotelSlug?: string;
  caption?: string;
}

export interface IHotelSettings {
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

export interface IHeroSlide {
  id: number | string;
  image: string;
  alt: string;
  location: string;
  sub: string;
  link?: string;
}

export interface IPortfolioStat {
  value: string;
  label: string;
}

export interface IExperience {
  id: string;
  category: string;
  title: string;
  description: string;
  image: string;
  icon: string;
  reverse?: boolean;
}

export interface IDestination {
  id: string;
  name: string;
  description: string;
  image: string;
}

export interface ITestimonial {
  id: string;
  name: string;
  location: string;
  avatar: string;
  stars: number;
  text: string;
  hotelSlug?: string;
}

export interface IHomepageContent {
  heroTitle: string;
  heroSubtitle: string;
  heroSlides: IHeroSlide[];
  aboutHeading: string;
  aboutKicker: string;
  aboutText: string[];
  aboutImage: string;
  portfolioStats: IPortfolioStat[];
  featuredRoomIds?: string[];
  featuredPackageIds?: string[];
  experiences: IExperience[];
  destinations: IDestination[];
  testimonials: ITestimonial[];
}

export interface IAmenity {
  icon: string;
  title: string;
  description: string;
}

export interface IHotel {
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
  rooms: IRoom[];
  amenities: IAmenity[];
  gallery: IGalleryItem[];
  testimonials?: ITestimonial[];
  hideRoomPrices?: boolean;
}

export interface IEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  destination?: string;
  hotel?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  interests?: string[];
  selectedItem?: string;
  message: string;
  status: 'new' | 'contacted' | 'confirmed' | 'closed';
  createdAt: string;
  notes?: string;
}

export interface IAppDataStore {
  hotelSettings: IHotelSettings;
  homepage: IHomepageContent;
  rooms: IRoom[];
  packages: IPackage[];
  gallery: IGalleryItem[];
  hotels: IHotel[];
  enquiries: IEnquiry[];
}

export interface IApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  errors?: unknown[];
}
