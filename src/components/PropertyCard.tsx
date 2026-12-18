import { BedDouble, Bath, Maximize2, Heart, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { Property } from '../types';
import { categoryLabel, FALLBACK_PROPERTY_IMAGE, formatPrice, statusLabel, transactionLabel } from '../lib/utils';
import { useUi } from '../context/UiContext';
import { useFavorites } from '../lib/favorites';

export function PropertyCard({ property, index = 0 }: { property: Property; index?: number }) {
  const { locale, t } = useUi();
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(property.id);
  const image = property.images?.[0] || FALLBACK_PROPERTY_IMAGE;
  const unavailable = property.status !== 'available';

  return (
    <article className="property-card" style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}>
      <div className="property-card__image-wrap">
        <Link to={`/bien/${property.slug}`} className="property-card__image-link" aria-label={`${t('seeProperty')} : ${property.title}`}>
          <img className="property-card__image protected-image" src={image} alt={property.title} loading="lazy" onContextMenu={(event) => event.preventDefault()} onError={(event) => { if (event.currentTarget.src.endsWith(FALLBACK_PROPERTY_IMAGE)) event.currentTarget.hidden = true; else event.currentTarget.src = FALLBACK_PROPERTY_IMAGE; }} />
        </Link>
        <span className={`property-badge ${unavailable ? 'property-badge--muted' : ''}`}>{unavailable ? statusLabel(property.status, locale) : transactionLabel(property.transactionType, locale)}</span>
        {property.exclusive && <span className="property-badge property-badge--exclusive">{t('exclusive')}</span>}
        {property.featured && !property.exclusive && <span className="property-badge property-badge--featured">{t('featuredTag')}</span>}
        <button type="button" className={`favorite-button ${favorite ? 'is-favorite' : ''}`} onClick={() => toggleFavorite(property.id)} aria-label={favorite ? t('removeFavorite') : t('addFavorite')} aria-pressed={favorite}><Heart size={18} fill={favorite ? 'currentColor' : 'none'} /></button>
        <div className="image-watermark" aria-hidden="true"><span>MR</span> MON RÉSEAU</div>
      </div>
      <div className="property-card__body">
        <div className="property-card__topline"><span>{categoryLabel(property.category, locale)}</span><span className="property-card__ref">{t('propertyRef')} {property.reference}</span></div>
        <Link to={`/bien/${property.slug}`} className="property-card__title"><h3>{property.title}</h3></Link>
        <p className="property-card__location"><span className="location-dot" />{property.neighborhood ? `${property.neighborhood}, ` : ''}{property.city}</p>
        <div className="property-card__details">
          {property.bedrooms > 0 && <span><BedDouble size={16} />{property.bedrooms} <span className="sr-only">{t('bedrooms')}</span></span>}
          {property.bathrooms > 0 && <span><Bath size={16} />{property.bathrooms} <span className="sr-only">{t('bathrooms')}</span></span>}
          {property.surface > 0 && <span><Maximize2 size={15} />{property.surface} m²</span>}
        </div>
        <div className="property-card__footer"><strong className="property-card__price">{formatPrice(property.price, property.currency, locale === 'fr' ? 'fr-TN' : locale === 'ar' ? 'ar-TN' : 'en-TN', property.transactionType)}</strong><Link className="property-card__action" to={`/bien/${property.slug}`}>{t('seeProperty')}<ArrowUpRight size={16} /></Link></div>
      </div>
    </article>
  );
}
