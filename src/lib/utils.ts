import type { Property, PropertyStatus, TransactionType } from '../types';

export const FALLBACK_PROPERTY_IMAGE = '/images/property-fallback.svg';

export function slugify(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function formatPrice(price: number, currency = 'TND', locale = 'fr-TN', transaction?: TransactionType) {
  const monthlyLabel = locale.startsWith('en') ? ' / month' : locale.startsWith('ar') ? ' / شهر' : ' / mois';
  const formatted = currency === 'TND'
    ? `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(price)} DT`
    : new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 }).format(price);
  return `${formatted}${transaction === 'rent' ? monthlyLabel : ''}`;
}

export function transactionLabel(type: TransactionType, locale = 'fr') {
  if (locale === 'en') return type === 'sale' ? 'For sale' : 'For rent';
  if (locale === 'ar') return type === 'sale' ? 'للبيع' : 'للإيجار';
  return type === 'sale' ? 'À vendre' : 'À louer';
}

export function statusLabel(status: PropertyStatus, locale = 'fr') {
  if (locale === 'en') return status === 'sold' ? 'Sold' : status === 'rented' ? 'Rented' : 'Available';
  if (locale === 'ar') return status === 'sold' ? 'مباع' : status === 'rented' ? 'مؤجر' : 'متاح';
  return status === 'sold' ? 'Vendu' : status === 'rented' ? 'Loué' : 'Disponible';
}

export function categoryLabel(category: string, locale = 'fr') {
  const labels: Record<string, { fr: string; en: string; ar: string }> = {
    villa: { fr: 'Villa', en: 'Villa', ar: 'فيلا' }, apartment: { fr: 'Appartement', en: 'Apartment', ar: 'شقة' },
    house: { fr: 'Maison', en: 'House', ar: 'منزل' }, land: { fr: 'Terrain', en: 'Land', ar: 'أرض' },
    commercial: { fr: 'Commerce', en: 'Commercial', ar: 'محل تجاري' }, office: { fr: 'Bureau', en: 'Office', ar: 'مكتب' },
    professional: { fr: 'Local professionnel', en: 'Business premises', ar: 'محل مهني' }, new_build: { fr: 'Programme neuf', en: 'New development', ar: 'مشروع جديد' },
  };
  return labels[category]?.[locale as 'fr' | 'en' | 'ar'] || category;
}

export function propertyFromRow(row: any): Property {
  const images = (row.property_images || []).slice().sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  const flags = row.features || {};
  return {
    id: row.id, title: row.title, slug: row.slug, reference: row.reference || row.ref || `MR-${String(row.id).slice(0, 8).toUpperCase()}`,
    description: row.description || '', transactionType: row.transaction_type || 'sale', category: row.category || 'apartment', price: Number(row.price || 0), currency: row.currency || 'TND',
    city: row.city || '', neighborhood: row.neighborhood || '', address: row.address || '', surface: Number(row.surface_m2 || row.surface || 0), landArea: row.land_area ? Number(row.land_area) : undefined,
    bedrooms: Number(row.bedrooms || 0), bathrooms: Number(row.bathrooms || 0), livingRooms: Number(row.living_rooms || 0), floor: row.floor ?? undefined, totalFloors: row.total_floors ?? undefined,
    condition: row.property_condition || row.condition || '', yearBuilt: row.year_built || undefined,
    parking: Boolean(row.parking), garage: Boolean(row.garage), pool: Boolean(row.swimming_pool ?? row.pool), garden: Boolean(row.garden), balcony: Boolean(row.balcony), terrace: Boolean(row.terrace), elevator: Boolean(row.elevator),
    airConditioning: Boolean(row.air_conditioning), heating: Boolean(row.central_heating ?? row.heating), furnished: Boolean(row.furnished), security: Boolean(row.security), amenities: row.amenities || flags.amenities || [],
    images: images.map((image: any) => image.url || image.public_url || '').filter(Boolean), status: row.availability_status || row.status || 'available', publicationStatus: row.publication_status || 'published',
    featured: Boolean(row.is_featured ?? row.featured), exclusive: Boolean(row.is_exclusive ?? row.exclusive), createdAt: row.created_at || new Date().toISOString(), publishedAt: row.published_at || undefined,
    latitude: row.latitude ? Number(row.latitude) : undefined, longitude: row.longitude ? Number(row.longitude) : undefined,
  };
}

export function propertyToRow(property: Partial<Property>) {
  return {
    title: property.title, slug: property.slug, reference: property.reference, description: property.description,
    transaction_type: property.transactionType, category: property.category, price: property.price, currency: property.currency || 'TND',
    city: property.city, neighborhood: property.neighborhood, address: property.address, surface_m2: property.surface, land_area: property.landArea,
    bedrooms: property.bedrooms, bathrooms: property.bathrooms, living_rooms: property.livingRooms, floor: property.floor, total_floors: property.totalFloors,
    property_condition: property.condition, year_built: property.yearBuilt,
    parking: property.parking, garage: property.garage, swimming_pool: property.pool, garden: property.garden, balcony: property.balcony,
    terrace: property.terrace, elevator: property.elevator, air_conditioning: property.airConditioning, central_heating: property.heating, furnished: property.furnished, security: property.security,
    amenities: property.amenities || [], availability_status: property.status, publication_status: property.publicationStatus,
    is_featured: property.featured, is_exclusive: property.exclusive, published_at: property.publicationStatus === 'published' ? new Date().toISOString() : null,
    latitude: property.latitude, longitude: property.longitude,
  };
}

export function persist<T>(key: string, value: T) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage may be unavailable in private browsing. */ }
}

export function readStored<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) as T : fallback;
  } catch { return fallback; }
}
