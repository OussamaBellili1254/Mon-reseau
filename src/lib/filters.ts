import type { Property, PropertyFilters } from '../types';

export const emptyFilters: PropertyFilters = {
  query: '', transactionType: 'all', city: '', neighborhood: '', category: '', minPrice: '', maxPrice: '', bedrooms: '', bathrooms: '', minSurface: '', maxSurface: '',
};

export function applyPropertyFilters(properties: Property[], filters: PropertyFilters) {
  const query = filters.query.trim().toLocaleLowerCase();
  return properties.filter((property) => {
    if (property.publicationStatus !== 'published') return false;
    if (filters.transactionType !== 'all' && property.transactionType !== filters.transactionType) return false;
    if (filters.city && property.city.toLocaleLowerCase() !== filters.city.toLocaleLowerCase()) return false;
    if (filters.neighborhood && !property.neighborhood.toLocaleLowerCase().includes(filters.neighborhood.toLocaleLowerCase())) return false;
    if (filters.category && property.category !== filters.category) return false;
    if (filters.minPrice && property.price < Number(filters.minPrice)) return false;
    if (filters.maxPrice && property.price > Number(filters.maxPrice)) return false;
    if (filters.bedrooms && property.bedrooms < Number(filters.bedrooms)) return false;
    if (filters.bathrooms && property.bathrooms < Number(filters.bathrooms)) return false;
    if (filters.minSurface && property.surface < Number(filters.minSurface)) return false;
    if (filters.maxSurface && property.surface > Number(filters.maxSurface)) return false;
    if (query && ![property.title, property.description, property.city, property.neighborhood, property.category, property.reference].join(' ').toLocaleLowerCase().includes(query)) return false;
    return true;
  });
}
