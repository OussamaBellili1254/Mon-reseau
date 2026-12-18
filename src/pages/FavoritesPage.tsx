import { Heart, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PropertyCard } from '../components/PropertyCard';
import { Seo } from '../components/Seo';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';
import { useFavorites } from '../lib/favorites';

export function FavoritesPage() {
  const { properties } = useAppData();
  const { favoriteIds, clearFavorites } = useFavorites();
  const { t } = useUi();
  const saved = favoriteIds
    .map((id) => properties.find((property) => property.id === id))
    .filter((property) => property && property.publicationStatus === 'published');

  return (
    <main className="page-shell favorites-page">
      <Seo title={t('favoritesTitle')} description={t('favoritesDescription')} path="/favoris" />
      <section className="listing-hero">
        <div className="container">
          <div className="listing-hero__crumb"><Link to="/">{t('home')}</Link> <span>/</span> {t('favorites')}</div>
          <div className="listing-hero__content">
            <div><span className="eyebrow eyebrow--light"><span />MON RÉSEAU</span><h1>{t('favoritesTitle')}</h1><p>{t('favoritesDescription')}</p></div>
            <div className="listing-hero__count"><strong>{saved.length.toString().padStart(2, '0')}</strong><span>{t('savedProperties')}</span></div>
          </div>
          <div className="listing-hero__stripe" />
        </div>
      </section>
      <section className="section listing-section"><div className="container">
        {saved.length ? <>
          <div className="listing-toolbar"><p><strong>{saved.length}</strong> {t('savedProperties')}</p><button type="button" className="button button--outline button--small" onClick={clearFavorites}><Trash2 size={15} />{t('clearFavorites')}</button></div>
          <div className="property-grid">{saved.map((property, index) => property && <PropertyCard key={property.id} property={property} index={index} />)}</div>
        </> : <div className="empty-state empty-state--large"><div className="empty-state__icon"><Heart size={26} /></div><h2>{t('noFavoritesTitle')}</h2><p>{t('noFavoritesText')}</p><Link className="button button--navy" to="/biens">{t('browseProperties')}</Link></div>}
      </div></section>
    </main>
  );
}
