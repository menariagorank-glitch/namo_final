import { z } from 'zod';

// ── Room Schemas ──
export const roomSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1, 'Room name is required'),
  slug: z.string().min(1, 'Slug is required'),
  hotelSlug: z.string().min(1, 'Hotel slug is required'),
  price: z.number().nonnegative('Price must be a non-negative number'),
  originalPrice: z.number().positive().optional(),
  currency: z.string().default('INR'),
  hidePrice: z.boolean().optional(),
  description: z.string().min(1, 'Description is required'),
  images: z.array(z.string()).min(1, 'At least one image is required'),
  amenities: z.array(z.string()).default([]),
  maxGuests: z.number().int().positive().default(2),
  bedType: z.string().default('King Bed'),
  size: z.string().default('350 sq.ft'),
  countBadge: z.string().optional(),
  badge: z.string().optional(),
  status: z.enum(['available', 'booked', 'maintenance']).default('available'),
});

export const updateRoomSchema = roomSchema.partial();

// ── Package Schemas ──
export const packageSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Package title is required'),
  slug: z.string().min(1, 'Slug is required'),
  hotelSlug: z.string().optional(),
  price: z.number().positive('Price must be a positive number'),
  originalPrice: z.number().positive().optional(),
  currency: z.string().default('INR'),
  hidePrice: z.boolean().optional(),
  description: z.string().min(1, 'Description is required'),
  includedItems: z.array(z.string()).default([]),
  image: z.string().min(1, 'Image URL is required'),
  duration: z.string().optional(),
  status: z.enum(['active', 'inactive']).default('active'),
  featured: z.boolean().default(false),
});

export const updatePackageSchema = packageSchema.partial();

// ── Gallery Schemas ──
export const galleryItemSchema = z.object({
  id: z.string().optional(),
  url: z.string().min(1, 'Image URL is required'),
  title: z.string().min(1, 'Title is required'),
  alt: z.string().min(1, 'Alt text is required'),
  category: z.string().optional(),
  hotelSlug: z.string().optional(),
  caption: z.string().optional(),
});

export const updateGalleryItemSchema = galleryItemSchema.partial();

// ── Hotel Settings Schema ──
export const hotelSettingsSchema = z.object({
  hotelName: z.string().min(1, 'Hotel name is required').optional(),
  brandTagline: z.string().optional(),
  phone: z.string().min(1, 'Phone number is required').optional(),
  email: z.string().email('Invalid email address').optional(),
  address: z.string().min(1, 'Address is required').optional(),
  whatsAppNumber: z.string().optional(),
  websiteUrl: z.string().optional(),
  socialLinks: z
    .object({
      facebook: z.string().optional(),
      instagram: z.string().optional(),
      twitter: z.string().optional(),
      youtube: z.string().optional(),
      whatsapp: z.string().optional(),
    })
    .optional(),
  mapEmbedUrl: z.string().optional(),
  checkInTime: z.string().optional(),
  checkOutTime: z.string().optional(),
  hideRoomPrices: z.boolean().optional(),
  priceOnRequestText: z.string().optional(),
});

// ── Homepage Schemas ──
export const heroSlideSchema = z.object({
  id: z.union([z.number(), z.string()]),
  image: z.string().min(1),
  alt: z.string().min(1),
  location: z.string().min(1),
  sub: z.string().min(1),
  link: z.string().optional(),
});

export const portfolioStatSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
});

export const experienceSchema = z.object({
  id: z.string(),
  category: z.string(),
  title: z.string(),
  description: z.string(),
  image: z.string(),
  icon: z.string(),
  reverse: z.boolean().optional(),
});

export const destinationSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  image: z.string(),
});

export const testimonialSchema = z.object({
  id: z.string(),
  name: z.string(),
  location: z.string(),
  avatar: z.string(),
  stars: z.number(),
  text: z.string(),
  hotelSlug: z.string().optional(),
});

export const homepageContentSchema = z.object({
  heroTitle: z.string().optional(),
  heroSubtitle: z.string().optional(),
  heroSlides: z.array(heroSlideSchema).optional(),
  aboutHeading: z.string().optional(),
  aboutKicker: z.string().optional(),
  aboutText: z.array(z.string()).optional(),
  aboutImage: z.string().optional(),
  portfolioStats: z.array(portfolioStatSchema).optional(),
  featuredRoomIds: z.array(z.string()).optional(),
  featuredPackageIds: z.array(z.string()).optional(),
  experiences: z.array(experienceSchema).optional(),
  destinations: z.array(destinationSchema).optional(),
  testimonials: z.array(testimonialSchema).optional(),
});

// ── Hotel Schemas ──
export const hotelSchema = z.object({
  slug: z.string().min(1, 'Slug is required'),
  name: z.string().min(1, 'Name is required'),
  tagline: z.string().optional(),
  propertyType: z.string().default('Heritage Property'),
  propertyTypeIcon: z.string().default('fa-solid fa-hotel'),
  location: z.string().optional(),
  city: z.string().min(1, 'City is required'),
  heroImage: z.string().min(1, 'Hero image is required'),
  aboutImage: z.string().optional(),
  badge: z.string().optional(),
  address: z.string().optional(),
  landmark: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional(),
  mapEmbedUrl: z.string().optional(),
  shortDescription: z.string().optional(),
  fullDescription: z.array(z.string()).default([]),
  highlights: z.array(z.string()).default([]),
  rooms: z.array(roomSchema).default([]),
  amenities: z
    .array(
      z.object({
        icon: z.string(),
        title: z.string(),
        description: z.string(),
      })
    )
    .default([]),
  gallery: z.array(galleryItemSchema).default([]),
  testimonials: z.array(testimonialSchema).optional(),
  hideRoomPrices: z.boolean().optional(),
});

export const updateHotelSchema = hotelSchema.partial();

