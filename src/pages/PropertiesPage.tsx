import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownWideNarrow, Grid2X2, List, Map, MapPin, Search, SlidersHorizontal, X, RotateCcw, Building2 } from 'lucide-react';
import { Seo } from '../components/Seo';
import { PropertyCard } from '../components/PropertyCard';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';
import { applyPropertyFilters, emptyFilters } from '../lib/filters';
import { propertyCategories } from '../lib/analytics';
import { categoryLabel, FALLBACK_PROPERTY_IMAGE, formatPrice } from '../lib/utils';
import type { PropertyFilters, TransactionType } from '../types';

export function PropertiesPage() {
  const { properties } = useAppData();
  const { t, locale } = useUi();
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState<PropertyFilters>({ ...emptyFilters });
  const [sort, setSort] = useState('newest');
  const [view, setView] = useState<'grid' | 'list' | 'map'>('grid');
  const [page, setPage] = useState(1);
  const pageSize = 9;

  useEffect(() => {
    const transaction = params.get('transaction');
    setFilters({
      ...emptyFilters,
      transactionType: transaction === 'sale' || transaction === 'rent' ? transaction : 'all',
      city: params.get('city') || '', category: params.get('category') || '', minPrice: params.get('minPrice') || '', maxPrice: params.get('maxPrice') || '',
      query: params.get('q') || '',
    });
    setPage(1);
  }, [params]);

  const setFilter = (key: keyof PropertyFilters, value: string) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const filtered = useMemo(() => {
    const result = applyPropertyFilters(properties, filters);
    if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
    if (sort === 'newest') result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return result;
  }, [properties, filters, sort]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const displayed = filtered.slice((page - 1) * pageSize, page * pageSize);
  const reset = () => { setFilters({ ...emptyFilters }); setParams({}); setPage(1); };
  const localizedTitle = filters.transactionType === 'sale' ? t('propertiesForSale') : filters.transactionType === 'rent' ? t('propertiesForRent') : t('allProperties');

  return (
    <main className="page-shell">
      <Seo title={localizedTitle} description={t('listingSeoDescription')} path="/biens" />
      <section className="listing-hero"><div className="container"><div className="listing-hero__crumb">{t('home')} <span>/</span> {t('listings')}</div><div className="listing-hero__content"><div><span className="eyebrow eyebrow--light"><span />{t('catalogEyebrow')}</span><h1>{localizedTitle}</h1><p>{t('listingDescription')}</p></div><div className="listing-hero__count"><strong>{properties.filter((property) => property.publicationStatus === 'published').length.toString().padStart(2, '0')}</strong><span>{t('portfolioCount')}</span></div></div><div className="listing-hero__stripe" /></div></section>

      <section className="section listing-section"><div className="container">
        <div className="listing-searchbar"><div className="listing-searchbar__heading"><SlidersHorizontal size={17} /><strong>{t('filters')}</strong><button type="button" onClick={reset}><RotateCcw size={14} />{t('reset')}</button></div>
          <div className="listing-filter-grid">
            <label><span>{t('transaction')}</span><select value={filters.transactionType} onChange={(event) => setFilter('transactionType', event.target.value as PropertyFilters['transactionType'])}><option value="all">{t('all')}</option><option value="sale">{t('forSale')}</option><option value="rent">{t('forRent')}</option></select></label>
            <label><span>{t('city')}</span><select value={filters.city} onChange={(event) => setFilter('city', event.target.value)}><option value="">{t('allCities')}</option>{Array.from(new Set(properties.map((property) => property.city))).filter(Boolean).sort().map((city) => <option value={city} key={city}>{city}</option>)}</select></label>
            <label><span>{t('neighborhood')}</span><input value={filters.neighborhood} onChange={(event) => setFilter('neighborhood', event.target.value)} placeholder={t('cityExample')} /></label>
            <label><span>{t('category')}</span><select value={filters.category} onChange={(event) => setFilter('category', event.target.value)}><option value="">{t('anyCategory')}</option>{propertyCategories.map((category) => <option value={category.id} key={category.id}>{categoryLabel(category.id, locale)}</option>)}</select></label>
            <label><span>{t('min')} — {t('price')}</span><input type="number" min="0" value={filters.minPrice} onChange={(event) => setFilter('minPrice', event.target.value)} placeholder="0 DT" /></label>
            <label><span>{t('max')} — {t('price')}</span><input type="number" min="0" value={filters.maxPrice} onChange={(event) => setFilter('maxPrice', event.target.value)} placeholder={t('noLimit')} /></label>
            <label><span>{t('bedrooms')} min.</span><select value={filters.bedrooms} onChange={(event) => setFilter('bedrooms', event.target.value)}><option value="">{t('indifferent')}</option>{[1, 2, 3, 4, 5].map((value) => <option value={value} key={value}>{value}+</option>)}</select></label>
            <label><span>{t('bathrooms')} min.</span><select value={filters.bathrooms} onChange={(event) => setFilter('bathrooms', event.target.value)}><option value="">{t('indifferent')}</option>{[1, 2, 3, 4].map((value) => <option value={value} key={value}>{value}+</option>)}</select></label>
            <label><span>{t('min')} — {t('surface')} (m²)</span><input type="number" min="0" value={filters.minSurface} onChange={(event) => setFilter('minSurface', event.target.value)} placeholder="—" /></label>
            <label><span>{t('max')} — {t('surface')} (m²)</span><input type="number" min="0" value={filters.maxSurface} onChange={(event) => setFilter('maxSurface', event.target.value)} placeholder="—" /></label>
          </div>
          <div className="listing-keyword"><Search size={17} /><input aria-label={t('keyword')} value={filters.query} onChange={(event) => setFilter('query', event.target.value)} placeholder={t('keywordSearch')} /><button type="button" onClick={() => setFilter('query', '')} aria-label={t('clearSearch')}><X size={16} /></button></div>
        </div>

        <div className="listing-toolbar"><p><strong>{filtered.length}</strong> {t('results')}{filters.city && <span className="listing-toolbar__tag"><MapPin size={13} />{filters.city}<button type="button" onClick={() => setFilter('city', '')} aria-label={t('removeCity')}><X size={12} /></button></span>}</p><div className="listing-toolbar__right"><label className="sort-select"><ArrowDownWideNarrow size={16} /><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="newest">{t('newest')}</option><option value="price-asc">{t('priceAsc')}</option><option value="price-desc">{t('priceDesc')}</option></select></label><div className="view-toggle" role="group" aria-label={t('viewMode')}><button type="button" className={view === 'grid' ? 'is-active' : ''} onClick={() => setView('grid')} aria-label={t('showInGrid')}><Grid2X2 size={17} /></button><button type="button" className={view === 'list' ? 'is-active' : ''} onClick={() => setView('list')} aria-label={t('showInList')}><List size={18} /></button><button type="button" className={view === 'map' ? 'is-active' : ''} onClick={() => setView('map')} aria-label={t('showOnMap')}><Map size={17} /></button></div></div></div>

        {view === 'map' && <div className="map-view"><div className="map-view__frame"><iframe title={t('mapListings')} src={`https://www.google.com/maps?q=${encodeURIComponent(filters.city || 'Tunisia')}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div><div className="map-view__list"><span className="eyebrow"><span />{t('mapListings')}</span><h2>{filtered.length} {t('mapResults')}</h2><p><MapPin size={16} />{filters.city || t('mapCityDefault')}</p>{displayed.map((property) => <button type="button" className="map-result" key={property.id} onClick={() => window.location.assign(`/bien/${property.slug}`)}><img src={property.images[0] || FALLBACK_PROPERTY_IMAGE} alt="" onError={(event) => { const image = event.currentTarget; if (!image.src.endsWith(FALLBACK_PROPERTY_IMAGE)) image.src = FALLBACK_PROPERTY_IMAGE; else image.hidden = true; }} /><span><strong>{property.title}</strong><small>{property.city} · {formatPrice(property.price, property.currency, locale === 'fr' ? 'fr-TN' : locale === 'ar' ? 'ar-TN' : 'en-TN', property.transactionType)}</small></span><MapPin size={16} /></button>)}</div></div>}

        {displayed.length ? <div className={`property-grid ${view === 'list' ? 'property-grid--list' : ''} ${view === 'map' ? 'property-grid--hidden' : ''}`}>{displayed.map((property, index) => <PropertyCard key={property.id} property={property} index={index} />)}</div> : <div className="empty-state empty-state--large"><div className="empty-state__icon"><Building2 size={28} /></div><h2>{t('noMatchTitle')}</h2><p>{t('noMatchText')}</p><button className="button button--navy" type="button" onClick={reset}>{t('resetFilters')}<RotateCcw size={16} /></button></div>}

        {filtered.length > pageSize && <nav className="pagination" aria-label={t('pagination')}>{Array.from({ length: totalPages }).map((_, index) => <button type="button" key={index + 1} className={page === index + 1 ? 'is-current' : ''} onClick={() => { setPage(index + 1); window.scrollTo({ top: 440, behavior: 'smooth' }); }}>{index + 1}</button>)}{page < totalPages && <button type="button" className="pagination__next" onClick={() => setPage((current) => Math.min(totalPages, current + 1))}>{t('next')} <ArrowDownWideNarrow size={14} /></button>}</nav>}
      </div></section>
    </main>
  );
}
