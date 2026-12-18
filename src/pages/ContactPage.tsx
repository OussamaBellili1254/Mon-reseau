import { useState } from 'react';
import { ArrowRight, Clock3, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';

export function ContactPage() {
  const { settings, addInquiry } = useAppData();
  const { t, toast } = useUi();
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', subject: '', message: '' });
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setSending(true);
    try {
      const subjects: Record<string, string> = { info: t('requestInfo'), buy: t('buyProperty'), rent: t('rentProperty'), valuation: t('estimateOrSell'), other: t('otherRequest') };
      await addInquiry({ ...form, fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim(), subject: subjects[form.subject] || form.subject, message: form.message.trim(), type: 'contact' });
      setSent(true); setForm({ fullName: '', email: '', phone: '', subject: '', message: '' });
      toast(t('contactSentToast'));
    } catch (error) { toast(error instanceof Error && error.message === 'BACKEND_NOT_CONFIGURED' ? t('backendUnavailable') : t('messageSendError'), 'error'); }
    finally { setSending(false); }
  };
  return (
    <main className="page-shell contact-page">
      <Seo title={t('contactSeoTitle')} description={t('contactSubtitle')} path="/contact" />
      <section className="contact-hero"><div className="container"><div className="listing-hero__crumb">{t('home')} <span>/</span> {t('contact')}</div><span className="eyebrow eyebrow--light"><span />{t('listening')}</span><h1>{t('contactPageTitle')}</h1><p>{t('contactHeroText')}</p></div><div className="contact-hero__decoration" /></section>
      <section className="section contact-section"><div className="container contact-layout"><div className="contact-info"><span className="eyebrow"><span />{t('talkProjectEyebrow')}</span><h2>{t('helpProject')}</h2><p>{t('chooseContact')}</p><div className="contact-info__items"><a href={`tel:${settings.phone.replace(/\s/g, '')}`}><span className="contact-info__icon"><Phone size={19} /></span><span><small>{t('callUs')}</small><strong>{settings.phone}</strong></span><ArrowRight size={16} /></a><a href={`mailto:${settings.email}`}><span className="contact-info__icon"><Mail size={19} /></span><span><small>{t('writeUs')}</small><strong>{settings.email}</strong></span><ArrowRight size={16} /></a><a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"><span className="contact-info__icon"><MessageCircle size={19} /></span><span><small>WhatsApp</small><strong>{t('chatAdvisor')}</strong></span><ArrowRight size={16} /></a><div><span className="contact-info__icon"><MapPin size={19} /></span><span><small>{t('ourAgency')}</small><strong>{settings.address}</strong></span></div><div><span className="contact-info__icon"><Clock3 size={19} /></span><span><small>{t('hours')}</small><strong>{settings.businessHours}</strong></span></div></div><Link className="contact-property-link" to="/biens">{t('lookingForProperty')} <span>{t('browseOurListings')} <ArrowRight size={15} /></span></Link></div>
      <div className="contact-form-card">{sent ? <div className="form-success form-success--contact"><span className="form-success__check">✓</span><span className="eyebrow"><span />{t('sent')}</span><h2>{t('messageThanks')}</h2><p>{t('messageReceived')}</p><button className="button button--navy" type="button" onClick={() => setSent(false)}>{t('sendAnother')}</button></div> : <form onSubmit={submit}><span className="eyebrow"><span />{t('writeMessage')}</span><h2>{t('howHelp')}</h2><div className="form-grid"><label className="form-field"><span>{t('fullName')} *</span><input required minLength={2} autoComplete="name" value={form.fullName} onChange={(event) => set('fullName', event.target.value)} placeholder={t('namePlaceholder')} /></label><label className="form-field"><span>{t('email')} *</span><input type="email" required autoComplete="email" value={form.email} onChange={(event) => set('email', event.target.value)} placeholder={t('emailExample')} /></label><label className="form-field"><span>{t('phone')} *</span><input type="tel" required minLength={8} autoComplete="tel" value={form.phone} onChange={(event) => set('phone', event.target.value)} placeholder={t('phoneExample')} /></label><label className="form-field"><span>{t('subject')} *</span><select required value={form.subject} onChange={(event) => set('subject', event.target.value)}><option value="">{t('subjectPlaceholder')}</option><option value="info">{t('requestInfo')}</option><option value="buy">{t('buyProperty')}</option><option value="rent">{t('rentProperty')}</option><option value="valuation">{t('estimateOrSell')}</option><option value="other">{t('otherRequest')}</option></select></label><label className="form-field form-field--full"><span>{t('message')} *</span><textarea required minLength={10} maxLength={2000} rows={6} value={form.message} onChange={(event) => set('message', event.target.value)} placeholder={t('messagePlaceholder')} /><small>{form.message.length} / 2 000</small></label></div><label className="consent-checkbox"><input required type="checkbox" /><span>{t('contactConsent')} <Link to="/confidentialite">{t('privacyPolicy')}</Link>.</span></label><button type="submit" className="button button--orange button--full" disabled={sending}>{sending ? t('sendInProgress') : t('send')}<Send size={17} /></button></form>}</div></div></section>
      <section className="contact-map-section"><div className="container"><div className="contact-map-heading"><div><span className="eyebrow"><span />{t('tunisia')}</span><h2>{t('locationTitle')}</h2></div><a className="button button--outline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`} target="_blank" rel="noreferrer"><MapPin size={16} />{t('directions')} <ArrowRight size={15} /></a></div><div className="contact-map"><iframe title={t('contactMapFrameTitle')} src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div></div></section>
    </main>
  );
}
