import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Facebook, Instagram, Linkedin, MapPin, Phone, Mail, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';

export function Footer() {
  const { settings, subscribeNewsletter } = useAppData();
  const { t, toast } = useUi();
  const [email, setEmail] = useState('');
  const [sending, setSending] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) { toast(t('invalidEmail'), 'error'); return; }
    setSending(true);
    try { await subscribeNewsletter(email); setEmail(''); toast(t('newsletterSuccess')); }
    catch (error) { toast(error instanceof Error && error.message === 'BACKEND_NOT_CONFIGURED' ? t('backendUnavailable') : t('newsletterError'), 'error'); }
    finally { setSending(false); }
  };
  return (
    <footer className="site-footer">
      <div className="footer-top container">
        <div className="footer-brand"><Link to="/" className="footer-logo"><BrandLogo inverse tagline logoUrl={settings.logoUrl} /></Link><p>{settings.slogan}</p><p className="footer-brand__desc">{t('listingFooter')}</p><div className="social-links">{settings.facebook && <a href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Facebook size={17} /></a>}{settings.instagram && <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Instagram size={17} /></a>}{settings.linkedin && <a href={settings.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={17} /></a>}<a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">WA</a></div></div>
        <div className="footer-column"><h3>{t('explore')}</h3><Link to="/">{t('home')}</Link><Link to="/acheter">{t('buy')}</Link><Link to="/louer">{t('rent')}</Link><Link to="/biens">{t('listings')}</Link><Link to="/vendre">{t('sell')}</Link></div>
        <div className="footer-column"><h3>{t('agency')}</h3><Link to="/a-propos">{t('about')}</Link><Link to="/contact">{t('contact')}</Link><Link to="/mentions-legales">{t('legalNotices')}</Link><Link to="/confidentialite">{t('privacy')}</Link><Link to="/admin">{t('adminArea')}</Link></div>
        <div className="footer-column footer-contact"><h3>{t('talkWithUs')}</h3><a href={`tel:${settings.phone.replace(/\s/g, '')}`}><Phone size={16} />{settings.phone}</a><a href={`mailto:${settings.email}`}><Mail size={16} />{settings.email}</a><span><MapPin size={16} />{settings.address}</span><form className="newsletter-form" onSubmit={submit}><label htmlFor="newsletter-email">{t('newsletter')}</label><div><input id="newsletter-email" type="email" placeholder={t('yourEmail')} value={email} onChange={(event) => setEmail(event.target.value)} required /><button type="submit" aria-label={t('subscribeNewsletter')} disabled={sending}>{sending ? '…' : <ArrowRight size={18} />}</button></div><small>{t('newsletterHint')}</small></form></div>
      </div>
      <div className="footer-bottom container"><span>© {new Date().getFullYear()} MON RÉSEAU. {t('rightsReserved')}</span><span>{t('madeInTunisia')}</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>{t('backTop')} <ArrowUpRight size={14} /></a></div>
    </footer>
  );
}
