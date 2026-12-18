import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Bath, BedDouble, Building2, CalendarDays, Check, ChevronLeft, ChevronRight, Copy, Heart, MapPin, Maximize2, MessageCircle, Printer, Share2, ShieldCheck, Waves, X } from 'lucide-react';
import { JsonLd, Seo } from '../components/Seo';
import { PropertyCard } from '../components/PropertyCard';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';
import { categoryLabel, FALLBACK_PROPERTY_IMAGE, formatPrice, statusLabel, transactionLabel } from '../lib/utils';
import { useFavorites } from '../lib/favorites';
import type { Property } from '../types';

export function PropertyDetailPage() {
  const { slug } = useParams();
  const { properties, addInquiry, settings } = useAppData();
  const { locale, t, toast } = useUi();
  const { isFavorite, toggleFavorite: toggleFavoriteById } = useFavorites();
  const navigate = useNavigate();
  const property = properties.find((item) => item.slug === slug && item.publicationStatus === 'published');
  const galleryImages = property?.images?.length ? property.images : [FALLBACK_PROPERTY_IMAGE];
  const [activeImage, setActiveImage] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', subject: 'info', message: '' });
  const similar = useMemo(() => property ? properties.filter((item) => item.id !== property.id && item.publicationStatus === 'published' && (item.category === property.category || item.city === property.city)).slice(0, 3) : [], [properties, property]);
  const propertyJsonLd = useMemo(() => property ? ({
    '@context': 'https://schema.org', '@type': 'Offer', name: property.title,
    description: property.description, price: property.price, priceCurrency: property.currency,
    availability: property.status === 'available' ? 'https://schema.org/InStock' : 'https://schema.org/SoldOut',
    url: typeof window !== 'undefined' ? window.location.href : undefined,
    itemOffered: {
      '@type': property.category === 'apartment' ? 'Apartment' : property.category === 'land' ? 'Place' : 'House',
      name: property.title,
      address: { '@type': 'PostalAddress', addressLocality: property.city, streetAddress: property.neighborhood || undefined, addressCountry: 'TN' },
      floorSize: property.surface ? { '@type': 'QuantitativeValue', value: property.surface, unitCode: 'MTK' } : undefined,
      numberOfBedrooms: property.bedrooms || undefined,
    },
  }) : null, [property]);

  useEffect(() => { setActiveImage(0); }, [slug]);
  useEffect(() => {
    if (!galleryOpen) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setGalleryOpen(false);
      if (event.key === 'ArrowRight') setActiveImage((current) => (current + 1) % (property?.images.length || 1));
      if (event.key === 'ArrowLeft') setActiveImage((current) => (current - 1 + (property?.images.length || 1)) % (property?.images.length || 1));
    };
    document.addEventListener('keydown', key);
    document.body.classList.add('gallery-open');
    return () => { document.removeEventListener('keydown', key); document.body.classList.remove('gallery-open'); };
  }, [galleryOpen, property?.images.length]);

  if (!property) return <NotFoundProperty onBack={() => navigate('/biens')} />;
  const favorite = isFavorite(property.id);
  const toggleFavorite = () => {
    toggleFavoriteById(property.id);
    toast(favorite ? t('favoriteRemoved') : t('favoriteAdded'), 'info');
  };
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ title: property.title, text: `${property.title} — MON RÉSEAU`, url: window.location.href });
      else if (navigator.clipboard) { await navigator.clipboard.writeText(window.location.href); toast(t('copiedLink')); }
      else toast(t('shareUnavailable'), 'error');
    } catch { /* The user may cancel the native share sheet. */ }
  };
  const send = async (event: React.FormEvent) => {
    event.preventDefault(); setSending(true);
    try {
      const subject = form.subject === 'visit' ? t('scheduleVisit') : form.subject === 'callback' ? t('callbackRequest') : t('requestInfo');
      await addInquiry({ ...form, subject, propertyId: property.id, propertyTitle: property.title, type: form.subject === 'visit' ? 'visit' : 'property' });
      toast(t('inquirySent'));
      setForm({ fullName: '', email: '', phone: '', subject: 'info', message: '' });
    } catch (error) { toast(error instanceof Error && error.message === 'BACKEND_NOT_CONFIGURED' ? t('backendUnavailable') : t('inquiryFailed'), 'error'); }
    finally { setSending(false); }
  };
  const incrementImage = (direction: number) => setActiveImage((current) => (current + direction + galleryImages.length) % galleryImages.length);
  const flagList: [keyof Property, string][] = [['parking', 'featureParking'], ['garage', 'featureGarage'], ['pool', 'featurePool'], ['garden', 'featureGarden'], ['balcony', 'featureBalcony'], ['terrace', 'featureTerrace'], ['elevator', 'featureElevator'], ['airConditioning', 'featureAirConditioning'], ['heating', 'featureHeating'], ['furnished', 'featureFurnished'], ['security', 'featureSecurity']];
  const amenities = flagList.filter(([key]) => Boolean(property[key])).map(([, labelKey]) => t(labelKey)).concat(property.amenities || []);
  const formatLocale = locale === 'fr' ? 'fr-TN' : locale === 'ar' ? 'ar-TN' : 'en-TN';
  const mapLocation = [property.neighborhood, property.city, 'Tunisia'].filter(Boolean).join(', ');

  return (
    <main className="page-shell property-detail-page">
      <Seo title={property.title} description={`${t('propertySeoDescription')} ${property.city} — ${formatPrice(property.price, property.currency, formatLocale, property.transactionType)}. ${t('propertySeoSuffix')}`} path={`/bien/${property.slug}`} />
      {propertyJsonLd && <JsonLd id="mon-reseau-property-offer" data={propertyJsonLd} />}
      <div className="container detail-container">
        <div className="detail-breadcrumb"><Link to="/biens"><ArrowLeft size={15} /> {t('backProperties')}</Link><span>/</span><span>{property.title}</span></div>
        <div className="detail-heading"><div><div className="detail-heading__tags"><span className="property-badge">{transactionLabel(property.transactionType, locale)}</span>{property.exclusive && <span className="property-badge property-badge--exclusive">{t('exclusive')}</span>}<span className="detail-heading__ref">{t('propertyRef')} {property.reference}</span></div><h1>{property.title}</h1><p><MapPin size={17} />{property.neighborhood ? `${property.neighborhood}, ` : ''}{property.city}</p></div><div className="detail-heading__actions"><button type="button" className="button button--outline button--small" onClick={share}><Share2 size={16} />{t('share')}</button><button type="button" className="button button--outline button--small" onClick={() => window.print()}><Printer size={16} />{t('print')}</button><button type="button" className={`icon-button ${favorite ? 'is-favorite' : ''}`} onClick={toggleFavorite} aria-label={favorite ? t('removeFavorite') : t('addFavorite')}><Heart fill={favorite ? 'currentColor' : 'none'} size={18} /></button></div></div>

        <section className="detail-gallery" aria-label={t('viewGallery')}>
          <button className="detail-gallery__main protected-image" type="button" onClick={() => setGalleryOpen(true)} onContextMenu={(event) => event.preventDefault()}><img src={galleryImages[activeImage]} alt={`${property.title} — ${t('photoNumber')} ${activeImage + 1}`} onError={(event) => { const image = event.currentTarget; if (!image.src.endsWith(FALLBACK_PROPERTY_IMAGE)) image.src = FALLBACK_PROPERTY_IMAGE; else image.hidden = true; }} /><span className="image-watermark"><span>MR</span> MON RÉSEAU</span><span className="detail-gallery__view">{t('enlargeGallery')} <ArrowUpRight size={15} /></span></button>
          <div className="detail-gallery__side">{galleryImages.slice(1, 3).map((image, index) => <button type="button" key={image} onClick={() => { setActiveImage(index + 1); setGalleryOpen(true); }} onContextMenu={(event) => event.preventDefault()}><img className="protected-image" src={image} alt={`${property.title} — ${t('photoNumber')} ${index + 2}`} onError={(event) => { const imageElement = event.currentTarget; if (!imageElement.src.endsWith(FALLBACK_PROPERTY_IMAGE)) imageElement.src = FALLBACK_PROPERTY_IMAGE; else imageElement.hidden = true; }} /><span className="image-watermark"><span>MR</span></span></button>)}{galleryImages.length > 3 && <button type="button" className="detail-gallery__more" onClick={() => setGalleryOpen(true)}><img className="protected-image" src={galleryImages[3]} alt="" onError={(event) => { const imageElement = event.currentTarget; if (!imageElement.src.endsWith(FALLBACK_PROPERTY_IMAGE)) imageElement.src = FALLBACK_PROPERTY_IMAGE; else imageElement.hidden = true; }} /><span>+{galleryImages.length - 3} {t('photoPlural')}</span></button>}</div>
          <div className="detail-gallery__count"><span>0{activeImage + 1}</span><i>/</i>0{galleryImages.length}</div>
        </section>

        <div className="detail-layout"><div className="detail-main-content">
          <div className="detail-overview"><div><span className="eyebrow"><span />{categoryLabel(property.category, locale)} · {property.city}</span><h2>{t('propertyTitle')}</h2><p>{property.description}</p><div className="detail-overview__features"><span><BedDouble size={19} /><strong>{property.bedrooms || '—'}</strong><small>{t('bedrooms')}</small></span><span><Bath size={19} /><strong>{property.bathrooms || '—'}</strong><small>{t('bathrooms')}</small></span><span><Maximize2 size={18} /><strong>{property.surface || property.landArea || '—'} {t('landUnit')}</strong><small>{property.landArea ? t('surfaceLand') : t('surface')}</small></span><span><Building2 size={19} /><strong>{property.floor ? `${property.floor}${property.totalFloors ? ` / ${property.totalFloors}` : ''}` : property.condition || '—'}</strong><small>{property.floor ? t('floor') : t('propertyCondition')}</small></span></div></div><div className="detail-overview__price"><span>{t('price')}</span><strong>{formatPrice(property.price, property.currency, formatLocale, property.transactionType)}</strong><small><CalendarDays size={14} />{t('publishedOn')} {new Date(property.publishedAt || property.createdAt).toLocaleDateString(formatLocale)}</small></div></div>
          <div className="detail-section"><div className="detail-section__heading"><div><span className="eyebrow"><span />{t('featuresEyebrow')}</span><h2>{t('featuresTitle')}</h2></div><ShieldCheck size={25} /></div><div className="feature-list">{amenities.length ? amenities.map((amenity) => <span key={amenity}><Check size={16} />{amenity}</span>) : <p>{t('noFeatures')}</p>}</div>{property.yearBuilt && <div className="detail-facts"><div><span>{t('builtYear')}</span><strong>{property.yearBuilt}</strong></div>{property.landArea && <div><span>{t('landArea')}</span><strong>{property.landArea} {t('landUnit')}</strong></div>}<div><span>{t('propertyCondition')}</span><strong>{property.condition || '—'}</strong></div><div><span>{t('availability')}</span><strong>{statusLabel(property.status, locale)}</strong></div></div>}</div>
          <div className="detail-section detail-map-section"><div className="detail-section__heading"><div><span className="eyebrow"><span />{t('locationEyebrow')}</span><h2>{t('atTheHeartOf')} {property.neighborhood || property.city}</h2></div><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapLocation)}`} target="_blank" rel="noreferrer" className="button button--outline button--small">{t('directions')} <ArrowUpRight size={15} /></a></div><div className="detail-map"><iframe title={`${t('mapTitlePrefix')} — ${property.title}`} src={`https://www.google.com/maps?q=${encodeURIComponent(mapLocation)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div><p className="detail-map__privacy"><MapPin size={14} />{t('exactAddressPrivate')}</p></div>
        </div>

        <aside className="detail-sidebar"><div className="contact-card"><span className="contact-card__eyebrow">{t('agentAvailable')}</span><div className="agent-profile"><div className="agent-avatar">MR</div><div><strong>{t('teamName')}</strong><span>{t('realEstateAdvice')}</span></div><span className="agent-online" /></div><div className="contact-card__price"><span>{transactionLabel(property.transactionType, locale)}</span><strong>{formatPrice(property.price, property.currency, formatLocale, property.transactionType)}</strong></div><a className="button button--orange button--full" href={`tel:${settings.phone.replace(/\s/g, '')}`}><span className="button__phone">☎</span>{t('call')} {settings.phone}</a><a className="button button--whatsapp button--full" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(t('propertyWhatsappIntro').replace('{reference}', property.reference).replace('{title}', property.title))}`} target="_blank" rel="noreferrer"><MessageCircle size={17} />{t('writeWhatsapp')}</a><div className="contact-card__divider"><span />{t('orSendRequest')}<span /></div><form className="detail-contact-form" onSubmit={send}><label><span>{t('fullName')}</span><input required minLength={2} value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} placeholder={t('noNamePlaceholder')} /></label><label><span>{t('email')}</span><input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder={t('emailExample')} /></label><label><span>{t('phone')}</span><input type="tel" required minLength={8} value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} placeholder={t('phoneExample')} /></label><label><span>{t('yourRequest')}</span><select value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })}><option value="info">{t('requestInfo')}</option><option value="visit">{t('scheduleVisit')}</option><option value="callback">{t('callbackRequest')}</option></select></label><label><span>{t('message')}</span><textarea required rows={3} minLength={10} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} placeholder={t('yourMessagePlaceholder')} /></label><label className="consent-checkbox"><input required type="checkbox" /><span>{t('propertyContactConsent')} <Link to="/confidentialite">{t('privacyPolicy')}</Link>.</span></label><button type="submit" className="button button--navy button--full" disabled={sending}>{sending ? t('sendInProgress') : t('sendMyRequest')}<ArrowRight size={16} /></button><small>{t('confidential')}</small></form></div><div className="detail-sidebar-note"><ShieldCheck size={17} /><span>Un accompagnement dédié, à chaque étape de votre projet.</span></div></aside></div>
      </div>

      {similar.length > 0 && <section className="section similar-section"><div className="container"><div className="section-row"><div><span className="eyebrow"><span />{t('continueSearch')}</span><h2>{t('similarProperties')}</h2></div><Link className="text-link" to="/biens">{t('allCatalogue')} <ArrowRight size={16} /></Link></div><div className="property-grid">{similar.map((item, index) => <PropertyCard key={item.id} property={item} index={index} />)}</div></div></section>}

      {galleryOpen && <div className="gallery-modal" role="dialog" aria-modal="true" aria-label={`${t('propertyGallery')} — ${property.title}`}><button type="button" className="gallery-modal__close" onClick={() => setGalleryOpen(false)} aria-label={t('closeGallery')}><X size={24} /></button><div className="gallery-modal__title"><strong>{property.title}</strong><span>{activeImage + 1} / {galleryImages.length}</span></div><button type="button" className="gallery-modal__arrow gallery-modal__arrow--left" onClick={() => incrementImage(-1)} aria-label={t('previousPhoto')}><ChevronLeft size={28} /></button><div className="gallery-modal__image-wrap"><img className="protected-image" src={galleryImages[activeImage]} alt={`${property.title} — ${t('photoNumber')} ${activeImage + 1}`} onContextMenu={(event) => event.preventDefault()} onError={(event) => { const imageElement = event.currentTarget; if (!imageElement.src.endsWith(FALLBACK_PROPERTY_IMAGE)) imageElement.src = FALLBACK_PROPERTY_IMAGE; else imageElement.hidden = true; }} /><span className="image-watermark"><span>MR</span> MON RÉSEAU</span></div><button type="button" className="gallery-modal__arrow gallery-modal__arrow--right" onClick={() => incrementImage(1)} aria-label={t('nextPhoto')}><ChevronRight size={28} /></button><div className="gallery-modal__thumbs">{galleryImages.map((image, index) => <button type="button" key={image} className={activeImage === index ? 'is-active' : ''} onClick={() => setActiveImage(index)} aria-label={`${t('photoNumber')} ${index + 1}`}><img src={image} alt="" onError={(event) => { const imageElement = event.currentTarget; if (!imageElement.src.endsWith(FALLBACK_PROPERTY_IMAGE)) imageElement.src = FALLBACK_PROPERTY_IMAGE; else imageElement.hidden = true; }} /></button>)}</div></div>}
    </main>
  );
}

function NotFoundProperty({ onBack }: { onBack: () => void }) {
  const { t } = useUi();
  return <main className="not-found-property"><div><Building2 size={34} /><span className="eyebrow"><span />{t('notFoundProperty')}</span><h1>{t('notFoundProperty')}</h1><p>{t('notFoundText')}</p><button type="button" className="button button--navy" onClick={onBack}><ArrowLeft size={16} />{t('backListings')}</button></div></main>;
}
