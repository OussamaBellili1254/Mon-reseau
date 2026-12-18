import { ArrowRight, Compass, HeartHandshake, ShieldCheck, Sparkles, UsersRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';
import { FALLBACK_PROPERTY_IMAGE } from '../lib/utils';

const values = [
  { icon: Compass, title: 'valueAccuracy', text: 'valueAccuracyText' },
  { icon: HeartHandshake, title: 'valueCloseness', text: 'valueClosenessText' },
  { icon: ShieldCheck, title: 'valueTransparency', text: 'valueTransparencyText' },
  { icon: Sparkles, title: 'valueExcellence', text: 'valueExcellenceText' },
];

export function AboutPage() {
  const { settings, properties } = useAppData();
  const { t, locale } = useUi();
  const aboutText = locale === 'fr' ? settings.aboutText : t('aboutText');
  return <main className="page-shell about-page">
    <Seo title={t('aboutSeoTitle')} description={t('aboutSeoDescription')} path="/a-propos" />
    <section className="about-hero"><img src="https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=2000&q=90" alt={t('architectureAlt')} onError={(event) => { const image = event.currentTarget; if (!image.src.endsWith(FALLBACK_PROPERTY_IMAGE)) image.src = FALLBACK_PROPERTY_IMAGE; else image.hidden = true; }} /><div className="about-hero__veil" /><div className="container about-hero__content"><div className="listing-hero__crumb">{t('home')} <span>/</span> {t('about')}</div><span className="eyebrow eyebrow--light"><span />{t('aboutHeroEyebrow')}</span><h1>{t('aboutHeroTitle')}</h1><p>{t('aboutHeroText')}</p></div><span className="about-hero__caption">{t('tunisia')} · {locale === 'ar' ? 'منذ' : locale === 'en' ? 'Since' : 'Depuis'} {new Date().getFullYear() - settings.experienceYears}</span></section>
    <section className="section about-story"><div className="container about-story__layout"><div className="about-story__label"><span className="eyebrow"><span />{t('whoWeAre')}</span><div className="about-story__stamp">MR<span>MON<br />RÉSEAU</span></div></div><div className="about-story__content"><h2>{t('aboutStoryTitle')}</h2><p>{aboutText}</p><p>{t('aboutStoryOne')}</p><p>{t('aboutStoryTwo')}</p><Link className="text-link" to="/contact">{t('aboutMeet')} <ArrowRight size={16} /></Link></div></div></section>
    <section className="about-image-band"><img src="https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=88" alt={t('architectureAlt')} loading="lazy" onError={(event) => { const image = event.currentTarget; if (!image.src.endsWith(FALLBACK_PROPERTY_IMAGE)) image.src = FALLBACK_PROPERTY_IMAGE; else image.hidden = true; }} /><div className="about-image-band__caption"><span>01 / {t('ourPerspective')}</span><p>{t('aboutImageCaption')}</p></div></section>
    <section className="section about-values"><div className="container"><div className="about-values__heading"><div><span className="eyebrow"><span />{t('whatDrivesUs')}</span><h2>{t('commitments')}</h2></div><p>{t('valuesIntro')}</p></div><div className="about-values__grid">{values.map(({ icon: Icon, title, text }, index) => <article key={title}><span className="about-values__number">0{index + 1}</span><Icon size={27} /><h3>{t(title)}</h3><p>{t(text)}</p></article>)}</div></div></section>
    <section className="about-numbers"><div className="container about-numbers__grid"><div><span className="eyebrow eyebrow--light"><span />{t('movingStory')}</span><h2>{t('networkHeadline')}</h2></div><div className="about-number"><strong>{properties.filter((property) => property.publicationStatus === 'published' && property.status === 'available').length}+</strong><span>{t('availableProperties')}</span></div><div className="about-number"><strong>{settings.satisfiedClients}%</strong><span>{t('satisfiedClients')}</span></div><div className="about-number"><strong>{settings.transactionsCompleted}+</strong><span>{t('completedTransactions')}</span></div><div className="about-number"><strong>{settings.experienceYears}+</strong><span>{t('yearsExperience')}</span></div></div></section>
    <section className="about-last-cta"><div className="container"><span className="eyebrow"><span />{t('meetTeam')}</span><h2>{t('conversationTitle')}</h2><Link className="button button--orange" to="/contact">{t('meetOurTeam')} <UsersRound size={17} /></Link></div></section>
  </main>;
}
