import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Phone, MessageCircle, Heart } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useUi } from '../context/UiContext';
import type { Locale } from '../types';
import { useAppData } from '../context/AppContext';
import { useFavorites } from '../lib/favorites';

const items = [
  ['home', '/'], ['buy', '/acheter'], ['rent', '/louer'], ['sell', '/vendre'], ['listings', '/biens'], ['about', '/a-propos'], ['contact', '/contact'],
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const { t, locale, setLocale } = useUi();
  const { settings } = useAppData();
  const { favoriteIds } = useFavorites();
  const isHome = location.pathname === '/';
  const solid = !isHome || scrolled;

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 28);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  useEffect(() => { setMenuOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.body.classList.toggle('menu-open', menuOpen);
    return () => document.body.classList.remove('menu-open');
  }, [menuOpen]);

  return (
    <header className={`site-header ${solid ? 'site-header--solid' : 'site-header--transparent'} ${menuOpen ? 'site-header--open' : ''}`}>
      <div className="header-inner">
        <Link className="header-logo" to="/" aria-label={t('brandHome')}><BrandLogo inverse tagline logoUrl={settings.logoUrl} /></Link>
        <nav className="desktop-nav" aria-label="Navigation principale">
          {items.map(([key, path]) => <NavLink key={path} end={path === '/'} to={path} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`}>{t(key)}</NavLink>)}
        </nav>
        <div className="header-actions">
          <label className="language-switcher" aria-label={t('chooseLanguage')}>
            <span className="sr-only">Langue</span>
            <select value={locale} onChange={(event) => setLocale(event.target.value as Locale)}>
              <option value="fr">FR</option><option value="en">EN</option><option value="ar">ع</option>
            </select>
          </label>
          <a className="header-whatsapp" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" aria-label={t('contactWhatsApp')}><MessageCircle size={17} /></a>
          <Link className="header-favorites" to="/favoris" aria-label={`${t('favorites')} (${favoriteIds.length})`} title={t('favorites')}><Heart size={17} /><span>{t('favorites')}</span>{favoriteIds.length > 0 && <small>{favoriteIds.length}</small>}</Link>
          <Link className="button button--orange header-submit" to="/vendre">{t('submitProperty')}<span aria-hidden="true">↗</span></Link>
          <button className="mobile-menu-toggle" type="button" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? t('close') : t('openMenu')} aria-expanded={menuOpen}>{menuOpen ? <X size={24} /> : <Menu size={24} />}</button>
        </div>
      </div>
      <div className={`mobile-nav ${menuOpen ? 'mobile-nav--visible' : ''}`}>
        <div className="mobile-nav__links">{items.map(([key, path]) => <NavLink key={path} end={path === '/'} to={path} className={({ isActive }) => `mobile-nav__link ${isActive ? 'is-active' : ''}`}><span>{t(key)}</span><span aria-hidden="true">↗</span></NavLink>)}</div>
        <div className="mobile-nav__contact"><a href={`tel:${settings.phone.replace(/\s/g, '')}`}><Phone size={18} />{settings.phone}</a><a className="button button--orange" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><MessageCircle size={18} />WhatsApp</a></div>
        <div className="mobile-nav__languages">{(['fr', 'en', 'ar'] as Locale[]).map((language) => <button type="button" key={language} className={locale === language ? 'is-selected' : ''} onClick={() => setLocale(language)}>{language === 'ar' ? 'العربية' : language === 'fr' ? 'Français' : 'English'}</button>)}</div>
      </div>
    </header>
  );
}
