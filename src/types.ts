export type TransactionType = 'sale' | 'rent';
export type PropertyStatus = 'available' | 'sold' | 'rented';
export type PublicationStatus = 'published' | 'draft';
export type InquiryStatus = 'new' | 'contacted' | 'in_progress' | 'completed';
export type Locale = 'fr' | 'en' | 'ar';

export interface Property {
  id: string;
  title: string;
  slug: string;
  reference: string;
  description: string;
  transactionType: TransactionType;
  category: string;
  price: number;
  currency: string;
  city: string;
  neighborhood: string;
  address: string;
  surface: number;
  landArea?: number;
  bedrooms: number;
  bathrooms: number;
  livingRooms?: number;
  floor?: number;
  totalFloors?: number;
  condition?: string;
  yearBuilt?: number;
  parking: boolean;
  garage: boolean;
  pool: boolean;
  garden: boolean;
  balcony: boolean;
  terrace: boolean;
  elevator: boolean;
  airConditioning: boolean;
  heating: boolean;
  furnished: boolean;
  security: boolean;
  amenities: string[];
  images: string[];
  status: PropertyStatus;
  publicationStatus: PublicationStatus;
  featured: boolean;
  exclusive: boolean;
  createdAt: string;
  publishedAt?: string;
  latitude?: number;
  longitude?: number;
}

export interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  propertyId?: string;
  customerId?: string;
  propertyTitle?: string;
  type: 'contact' | 'property' | 'visit' | 'owner';
  status: InquiryStatus;
  createdAt: string;
}

export interface OwnerSubmission {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  category: string;
  transactionType: TransactionType;
  estimatedPrice?: number;
  surface?: number;
  description: string;
  imagePaths: string[];
  status: InquiryStatus;
  createdAt: string;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  createdAt: string;
  inquiryCount: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  date: string;
  avatar: string;
  published: boolean;
}

export interface WebsiteSettings {
  agencyName: string;
  logoUrl: string;
  slogan: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  businessHours: string;
  facebook: string;
  instagram: string;
  linkedin: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutText: string;
  primaryColor: string;
  accentColor: string;
  experienceYears: number;
  satisfiedClients: number;
  transactionsCompleted: number;
  seoTitle: string;
  seoDescription: string;
}

export interface PropertyFilters {
  query: string;
  transactionType: 'all' | TransactionType;
  city: string;
  neighborhood: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  bedrooms: string;
  bathrooms: string;
  minSurface: string;
  maxSurface: string;
}
