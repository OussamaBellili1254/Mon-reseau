import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Building2, ChevronRight, Handshake, HeartHandshake, Pause, Play, ShieldCheck, Star, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { JsonLd, Seo } from '../components/Seo';
import { SearchBar } from '../components/SearchBar';
import { PropertyCard } from '../components/PropertyCard';
import { SectionHeading } from '../components/SectionHeading';
import { heroSlides, propertyCategories } from '../lib/analytics';
import { categoryLabel, FALLBACK_PROPERTY_IMAGE } from '../lib/utils';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';

const benefits = [
  { icon: BadgeCheck, titleKey: 'expertiseTitle', textKey: 'expertiseText' },
  { icon: HeartHandshake, titleKey: 'supportTitle', textKey: 'supportText' },
  { icon: Building2, titleKey: 'selectionTitle', textKey: 'selectionText' },
  { icon: ShieldCheck, titleKey: 'transparencyTitle', textKey: 'transparencyText' },
];
const categoryCopyKeys: Record<string, string> = { villa: 'categoryVillaText', apartment: 'categoryApartmentText', house: 'categoryHouseText', land: 'categoryLandText', commercial: 'categoryCommercialText', office: 'categoryOfficeText', professional: 'categoryProfessionalText', new_build: 'categoryNewBuildText' };

export function HomePage() {
  const { properties, testimonials, settings } = useAppData();
  const { t, locale } = useUi();
  const [slide, setSlide] = useState(0);
  const [featuredSlide, setFeaturedSlide] = useState(0);
  const [featuredPaused, setFeaturedPaused] = useState(false);
  const [featuredInteraction, setFeaturedInteraction] = useState(false);
  const [testimonial, setTestimonial] = useState(0);
  const featured = useMemo(() => properties.filter((property) => property.publicationStatus === 'published' && property.featured).slice(0, 8), [properties]);
  const visibleFeatured = useMemo(() => featured.length <= 3 ? featured : Array.from({ length: 3 }, (_, index) => featured[(featuredSlide + index) % featured.length]), [featured, featuredSlide]);
  const publishedTestimonials = testimonials.filter((item) => item.published);
  const availableCount = properties.filter((property) => property.publicationStatus === 'published' && property.status === 'available').length;
  const formatLocale = locale === 'fr' ? 'fr-TN' : locale === 'ar' ? 'ar-TN' : 'en-TN';
  const agencyJsonLd = useMemo(() => ({
    '@context': 'https://schema.org', '@type': 'RealEstateAgent', name: settings.agencyName,
    description: settings.seoDescription, telephone: settings.phone, email: settings.email,
    address: { '@type': 'PostalAddress', streetAddress: settings.address, addressCountry: 'TN' },
    url: typeof window !== 'undefined' ? window.location.origin : undefined,
    sameAs: [settings.facebook, settings.instagram, settings.linkedin].filter(Boolean),
  }), [settings.agencyName, settings.seoDescription, settings.phone, settings.email, settings.address, settings.facebook, settings.instagram, settings.linkedin]);

  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % heroSlides.length), 5000);
    return () => window.clearInterval(timer);
  }, []);
  useEffect(() => {
    if (featured.length <= 3 || featuredPaused || featuredInteraction || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setFeaturedSlide((current) => (current + 1) % featured.length), 5500);
    return () => window.clearInterval(timer);
  }, [featured.length, featuredPaused, featuredInteraction]);
  useEffect(() => { setFeaturedSlide((current) => featured.length ? current % featured.length : 0); }, [featured.length]);
  useEffect(() => { if (publishedTestimonials.length) setTestimonial((current) => current % publishedTestimonials.length); }, [publishedTestimonials.length]);
  const nextSlide = () => setSlide((current) => (current + 1) % heroSlides.length);
  const previousSlide = () => setSlide((current) => (current - 1 + heroSlides.length) % heroSlides.length);
  const nextFeatured = () => { if (featured.length) setFeaturedSlide((current) => (current + 1) % featured.length); };
  const previousFeatured = () => { if (featured.length) setFeaturedSlide((current) => (current - 1 + featured.length) % featured.length); };
  const nextTestimonial = () => setTestimonial((current) => (current + 1) % Math.max(publishedTestimonials.length, 1));
  const previousTestimonial = () => setTestimonial((current) => (current - 1 + Math.max(publishedTestimonials.length, 1)) % Math.max(publishedTestimonials.length, 1));
  const currentTestimonial = publishedTestimonials[testimonial];

  return (
    <main>
      <Seo title={settings.seoTitle || 'MON RÉSEAU | Agence Immobilière'} description={settings.seoDescription || 'Achetez, louez ou confiez votre bien à MON RÉSEAU. Une sélection immobilière en Tunisie.'} path="/" brandSuffix={false} />
      <JsonLd id="mon-reseau-real-estate-agent" data={agencyJsonLd} />
      <section className="hero" aria-label={t('welcome')}>
        <div className="hero__slides" aria-hidden="true">{heroSlides.map((item, index) => <div key={item.image} className={`hero__slide ${index === slide ? 'is-active' : ''}`} style={{ backgroundImage: `url("${item.image}")` }}><img src={item.image} alt="" onError={(event) => { const image = event.currentTarget; if (!image.src.endsWith(FALLBACK_PROPERTY_IMAGE)) image.src = FALLBACK_PROPERTY_IMAGE; else image.hidden = true; }} /></div>)}</div>
        <div className="hero__shade" />
        <div className="container hero__content">
          <div className="hero__copy">
            <div className="hero__eyebrow"><span className="hero__eyebrow-line" />{t(`heroEyebrow${slide + 1}`)}<span className="hero__eyebrow-index">0{slide + 1}<i />0{heroSlides.length}</span></div>
            <h1>{locale === 'fr' ? (settings.heroTitle || t('heroTitle')) : t('heroTitle')}</h1>
            <p>{locale === 'fr' ? (settings.heroSubtitle || t('heroSubtitle')) : t('heroSubtitle')}</p>
            <div className="hero__trust"><span className="hero__avatar-stack"><i>MR</i><i>✓</i><i>+</i></span><span>{t('heroTrust')}</span><span className="hero__trust-stars">★★★★★</span></div>
          </div>
          <div className="hero__controls"><button type="button" onClick={previousSlide} aria-label={t('previousImage')}><ArrowLeft size={18} /></button><div className="hero__dots">{heroSlides.map((item, index) => <button key={item.image} type="button" className={index === slide ? 'is-active' : ''} onClick={() => setSlide(index)} aria-label={`${t('showPhoto')} ${index + 1}`} aria-pressed={index === slide} />)}</div><button type="button" onClick={nextSlide} aria-label={t('nextImage')}><ArrowRight size={18} /></button></div>
          <a href="#decouvrir" className="hero__scroll" aria-label={t('scrollDiscover')}><span>{t('scrollDiscover')}</span><ArrowDown size={15} /></a>
        </div>
        <div className="hero__search container"><SearchBar /></div>
      </section>

      <section className="section section--featured" id="decouvrir" onMouseEnter={() => setFeaturedInteraction(true)} onMouseLeave={() => setFeaturedInteraction(false)} onFocusCapture={() => setFeaturedInteraction(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFeaturedInteraction(false); }}>
        <div className="container">
          <div className="section-row"><SectionHeading eyebrow={t('featuredEyebrow')} title={t('featured')} description={t('featuredDescription')} align="left" /><Link className="button button--outline" to="/biens">{t('seeAll')}<ArrowUpRight size={16} /></Link></div>
          {featured.length ? <><div className="property-grid" aria-live={featuredPaused || featuredInteraction ? 'polite' : 'off'}>{visibleFeatured.map((property, index) => <PropertyCard key={property.id} property={property} index={index} />)}</div>{featured.length > 3 && <div className="featured-carousel-controls" aria-label={t('featured')}><button type="button" onClick={previousFeatured} aria-label={t('previousFeatured')}><ArrowLeft size={17} /></button><div>{featured.map((property, index) => <button type="button" key={property.id} className={index === featuredSlide ? 'is-active' : ''} onClick={() => setFeaturedSlide(index)} aria-label={`${t('showFeaturedSlide')} ${index + 1}`} aria-pressed={index === featuredSlide} />)}</div><button type="button" onClick={nextFeatured} aria-label={t('nextFeatured')}><ArrowRight size={17} /></button><button type="button" onClick={() => setFeaturedPaused((current) => !current)} aria-label={featuredPaused ? t('resumeFeatured') : t('pauseFeatured')} aria-pressed={featuredPaused}>{featuredPaused ? <Play size={15} /> : <Pause size={15} />}</button></div>}</> : <div className="empty-state"><Building2 size={28} /><h3>{t('selectionPreparing')}</h3><p>{t('publishedSoon')}</p><Link className="button button--navy" to="/biens">{t('exploreCatalog')}</Link></div>}
          <div className="center-action"><Link className="button button--navy" to="/biens">{t('seeAll')}<ArrowRight size={17} /></Link></div>
        </div>
      </section>

      <section className="section section--categories">
        <div className="container"><SectionHeading eyebrow={t('categoriesEyebrow')} title={t('categoriesTitle')} description={t('categoriesDescription')} />
          <div className="category-grid">{propertyCategories.map((category, index) => <Link className={`category-card category-card--${index + 1}`} to={`/biens?category=${category.id}`} key={category.id}><img src={category.image} alt={categoryLabel(category.id, locale)} loading="lazy" onError={(event) => { const image = event.currentTarget; if (!image.src.endsWith(FALLBACK_PROPERTY_IMAGE)) image.src = FALLBACK_PROPERTY_IMAGE; else image.hidden = true; }} /><span className="category-card__shade" /><span className="category-card__copy"><strong>{categoryLabel(category.id, locale)}</strong><small>{t(categoryCopyKeys[category.id])}</small></span><span className="category-card__arrow"><ArrowUpRight size={18} /></span></Link>)}</div>
        </div>
      </section>

      <section className="section section--benefits"><div className="container"><div className="benefits-intro"><div><span className="eyebrow"><span />{t('differenceEyebrow')}</span><h2>{t('why')}</h2></div><p>{t('benefitsIntro')}</p></div><div className="benefits-grid">{benefits.map(({ icon: Icon, titleKey, textKey }, index) => <article className="benefit-card" key={titleKey}><span className="benefit-card__number">0{index + 1}</span><div className="benefit-card__icon"><Icon size={24} strokeWidth={1.8} /></div><h3>{t(titleKey)}</h3><p>{t(textKey)}</p><span className="benefit-card__line" /></article>)}</div></div></section>

      <section className="about-section"><div className="about-section__image"><img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=88" alt={t('architectureAlt')} loading="lazy" onError={(event) => { const image = event.currentTarget; if (!image.src.endsWith(FALLBACK_PROPERTY_IMAGE)) image.src = FALLBACK_PROPERTY_IMAGE; else image.hidden = true; }} /><span className="about-image-note"><span>01 / 03</span> {t('soulfulSpaces')}</span></div><div className="about-section__content"><span className="eyebrow"><span />{t('welcome')}</span><h2>{t('aboutHeading')}</h2><p>{locale === 'fr' ? settings.aboutText : t('aboutText')}</p><p className="about-section__secondary">{t('aboutSecondary')}</p><Link to="/a-propos" className="button button--navy">{t('learnMore')}<ArrowUpRight size={16} /></Link><div className="stats-row"><div><strong>{availableCount}<span>+</span></strong><span>{t('availableProperties')}</span></div><div><strong>{settings.satisfiedClients}<span>%</span></strong><span>{t('satisfiedClients')}</span></div><div><strong>{settings.transactionsCompleted}<span>+</span></strong><span>{t('completedTransactions')}</span></div><div><strong>{settings.experienceYears}<span>+</span></strong><span>{t('yearsExperience')}</span></div></div></div></section>

      <section className="section section--testimonials"><div className="container testimonial-layout"><div className="testimonial-heading"><SectionHeading eyebrow={t('testimonialEyebrow')} title={t('testimonials')} description={t('testimonialDescription')} align="left" /><div className="testimonial-controls"><button type="button" onClick={previousTestimonial} aria-label={t('previousReview')}><ArrowLeft size={19} /></button><button type="button" onClick={nextTestimonial} aria-label={t('nextReview')}><ArrowRight size={19} /></button></div></div>{currentTestimonial ? <article className="testimonial-card"><div className="testimonial-card__top"><span className="quote-mark">“</span><div className="testimonial-stars">{Array.from({ length: currentTestimonial.rating }).map((_, index) => <Star key={index} size={15} fill="currentColor" />)}</div></div><blockquote>{currentTestimonial.quote}</blockquote><div className="testimonial-card__person"><img src={currentTestimonial.avatar || FALLBACK_PROPERTY_IMAGE} alt={currentTestimonial.name} loading="lazy" onError={(event) => { const image = event.currentTarget; if (!image.src.endsWith(FALLBACK_PROPERTY_IMAGE)) image.src = FALLBACK_PROPERTY_IMAGE; else image.hidden = true; }} /><div><strong>{currentTestimonial.name}</strong><span>{currentTestimonial.role}</span></div><time>{new Date(currentTestimonial.date).toLocaleDateString(formatLocale, { month: 'long', year: 'numeric' })}</time></div><div className="testimonial-card__pagination"><span className="testimonial-card__active-dot" />{publishedTestimonials.length > 1 && <span>0{testimonial + 1} <i>/</i> 0{publishedTestimonials.length}</span>}</div></article> : <div className="testimonial-card testimonial-card--empty"><Star size={20} /><p>{t('testimonialEmpty')}</p></div>}</div></section>

      <section className="cta-banner"><div className="cta-banner__pattern" /><div className="container cta-banner__content"><div><span className="eyebrow eyebrow--light"><span />{t('ctaEyebrow')}</span><h2>{t('ctaTitle')}</h2><p>{t('ctaText')}</p></div><div className="cta-banner__actions"><Link to="/contact" className="button button--orange">{t('contactUs')}<ArrowUpRight size={16} /></Link><Link to="/biens" className="button button--white-outline">{t('listings')}<ChevronRight size={17} /></Link></div><TrendingUp className="cta-banner__watermark" size={180} /></div></section>
    </main>
  );
}
