import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Camera, CheckCircle2, ChevronDown, ShieldCheck, Sparkles, UploadCloud, X } from 'lucide-react';
import { Seo } from '../components/Seo';
import { SectionHeading } from '../components/SectionHeading';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';
import { propertyCategories } from '../lib/analytics';
import { categoryLabel } from '../lib/utils';
import type { TransactionType } from '../types';

export function OwnerPage() {
  const { addOwnerSubmission } = useAppData();
  const { t, toast, locale } = useUi();
  const fileInput = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', city: '', address: '', category: '', transactionType: 'sale' as TransactionType, estimatedPrice: '', surface: '', description: '' });
  useEffect(() => () => previewUrls.forEach((url) => URL.revokeObjectURL(url)), [previewUrls]);
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const next = [...files];
    for (const file of Array.from(incoming)) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { toast(`${file.name} ${t('invalidPhoto')}`, 'error'); continue; }
      if (file.size > 10 * 1024 * 1024) { toast(`${file.name} ${t('fileTooLarge')}`, 'error'); continue; }
      if (next.length < 8) next.push(file); else toast(t('maxPhotos'), 'info');
    }
    setFiles(next);
    setPreviewUrls(next.map((file) => URL.createObjectURL(file)));
  };
  const removeFile = (index: number) => {
    const next = files.filter((_, itemIndex) => itemIndex !== index);
    setFiles(next); setPreviewUrls(next.map((file) => URL.createObjectURL(file)));
  };
  const submit = async (event: React.FormEvent) => {
    event.preventDefault(); setSending(true);
    try {
      await addOwnerSubmission({
        fullName: form.fullName.trim(), email: form.email.trim(), phone: form.phone.trim(), city: form.city.trim(), address: form.address.trim(),
        category: form.category, transactionType: form.transactionType, estimatedPrice: Number(form.estimatedPrice) || undefined, surface: Number(form.surface) || undefined, description: form.description.trim(),
      }, files);
      setSuccess(true); setFiles([]); setPreviewUrls([]);
      toast(t('ownerReceived'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      toast(message === 'BACKEND_NOT_CONFIGURED' ? t('backendUnavailable') : message || t('ownerSendError'), 'error');
    } finally { setSending(false); }
  };

  return (
    <main className="page-shell owner-page">
      <Seo title={t('ownerTitle')} description={t('ownerSeoDescription')} path="/vendre" />
      <section className="owner-hero"><div className="owner-hero__image" /><div className="container owner-hero__content"><div className="owner-hero__crumb">{t('home')} <span>/</span> {t('sell')}</div><span className="eyebrow eyebrow--light"><span />{t('ownerEyebrow')}</span><h1>{t('ownerTitle')}</h1><p>{t('ownerIntro')}</p><a className="button button--orange" href="#deposer">{t('sendRequest')} <ArrowRight size={17} /></a></div><div className="owner-hero__watermark">MON<br />RÉSEAU</div></section>
      <section className="section owner-process"><div className="container"><div className="owner-process__grid"><div className="owner-process__intro"><span className="eyebrow"><span />{t('ownerProcessEyebrow')}</span><h2>{t('ownerProcessTitle')}</h2><p>{t('ownerProcessText')}</p></div><div className="owner-step"><span>01</span><h3>{t('talkProject')}</h3><p>{t('describeProperty')}</p></div><div className="owner-step"><span>02</span><h3>{t('valuationTitle')}</h3><p>{t('valuationText')}</p></div><div className="owner-step"><span>03</span><h3>{t('moveTogether')}</h3><p>{t('moveText')}</p></div></div></div></section>
      <section className="section owner-form-section" id="deposer"><div className="container owner-form-layout"><aside className="owner-form-aside"><SectionHeading eyebrow={t('ownerFormIntro')} title={t('ownerFormTitle')} description={t('ownerFormDescription')} align="left" /><div className="owner-assurance"><span><ShieldCheck size={20} /></span><div><strong>{t('sellerPrivacy')}</strong><p>{t('teamOnly')}</p></div></div><div className="owner-assurance"><span><Sparkles size={20} /></span><div><strong>{t('valuationAssurance')}</strong><p>{t('valuationAssuranceText')}</p></div></div><div className="owner-photo-note"><Camera size={18} /><p>{t('propertyPhotoTip')}</p></div></aside>
        <div className="owner-form-card" id="owner-form-card">
          {success ? <div className="form-success"><span><CheckCircle2 size={33} /></span><span className="eyebrow"><span />{t('ownerSent')}</span><h2>{t('ownerThanks')}</h2><p>{t('ownerReceived')}</p><button className="button button--navy" type="button" onClick={() => { setSuccess(false); setForm({ fullName: '', phone: '', email: '', city: '', address: '', category: '', transactionType: 'sale', estimatedPrice: '', surface: '', description: '' }); }}>{t('anotherRequest')}</button></div> : <form onSubmit={submit}>
            <div className="form-card-heading"><div><span className="eyebrow"><span />{t('ownerFormEyebrow')}</span><h2>{t('propertyFormTitle')}</h2></div><span className="required-note">{t('requiredFields')}</span></div>
            <div className="form-group-title"><span>01</span><strong>{t('contactDetails')}</strong></div>
            <div className="form-grid"><label className="form-field"><span>{t('fullName')} *</span><input required minLength={2} autoComplete="name" value={form.fullName} onChange={(event) => set('fullName', event.target.value)} placeholder={t('namePlaceholder')} /></label><label className="form-field"><span>{t('phone')} *</span><input required type="tel" autoComplete="tel" minLength={8} value={form.phone} onChange={(event) => set('phone', event.target.value)} placeholder={t('phoneExample')} /></label><label className="form-field form-field--full"><span>{t('email')} *</span><input required type="email" autoComplete="email" value={form.email} onChange={(event) => set('email', event.target.value)} placeholder={t('emailExample')} /></label></div>
            <div className="form-group-title"><span>02</span><strong>{t('propertyInformation')}</strong></div>
            <div className="form-grid"><label className="form-field"><span>{t('city')} *</span><input required value={form.city} onChange={(event) => set('city', event.target.value)} placeholder={t('cityPlaceholder')} /></label><label className="form-field"><span>{t('addressOrArea')} *</span><input required value={form.address} onChange={(event) => set('address', event.target.value)} placeholder={t('addressPlaceholder')} /></label><label className="form-field"><span>{t('category')} *</span><span className="select-wrap"><select required value={form.category} onChange={(event) => set('category', event.target.value)}><option value="">{t('categoryPlaceholder')}</option>{propertyCategories.map((category) => <option value={category.id} key={category.id}>{categoryLabel(category.id, locale)}</option>)}</select><ChevronDown size={16} /></span></label><label className="form-field"><span>{t('yourPlan')} *</span><span className="select-wrap"><select value={form.transactionType} onChange={(event) => set('transactionType', event.target.value as TransactionType)}><option value="sale">{t('saleAction')}</option><option value="rent">{t('rentAction')}</option></select><ChevronDown size={16} /></span></label><label className="form-field"><span>{t('estimatedPrice')}</span><input type="number" min="0" value={form.estimatedPrice} onChange={(event) => set('estimatedPrice', event.target.value)} placeholder={t('pricePlaceholder')} /></label><label className="form-field"><span>{t('surface')} (m²)</span><input type="number" min="1" value={form.surface} onChange={(event) => set('surface', event.target.value)} placeholder={t('areaPlaceholder')} /></label><label className="form-field form-field--full"><span>{t('propertyDescription')} *</span><textarea required minLength={15} maxLength={2000} rows={5} value={form.description} onChange={(event) => set('description', event.target.value)} placeholder={t('descriptionPlaceholder')} /><small>{form.description.length} / 2 000 · {t('minChars')} 15</small></label></div>
            <div className="form-group-title"><span>03</span><strong>{t('photosOptional')}</strong></div>
            <div className="upload-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(event.dataTransfer.files); }}><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(event) => { addFiles(event.target.files); event.currentTarget.value = ''; }} /><UploadCloud size={25} /><strong>{t('photosDrag')}</strong><span>{t('or')}</span><button className="button button--outline button--small" type="button" onClick={() => fileInput.current?.click()}>{t('choosePhotos')}</button><small>{t('photosHint')}</small></div>
            {previewUrls.length > 0 && <div className="upload-previews">{previewUrls.map((url, index) => <div key={`${url}-${index}`}><img src={url} alt={`${t('uploadPreviewAlt')} ${index + 1}`} /><button type="button" onClick={() => removeFile(index)} aria-label={t('removePhoto')}><X size={14} /></button></div>)}</div>}
            <label className="consent-checkbox"><input required type="checkbox" /><span>{t('ownerConsent')} <LinkToPrivacy /></span></label>
            <button className="button button--orange button--full owner-submit" type="submit" disabled={sending}>{sending ? t('sendInProgress') : t('sendRequest')}<ArrowRight size={18} /></button><p className="form-privacy">{t('ownerNoPublish')}</p>
          </form>}
        </div>
      </div></section>
    </main>
  );
}

function LinkToPrivacy() { const { t } = useUi(); return <a href="/confidentialite" target="_blank" rel="noreferrer">{t('ownerPrivacyLink')}</a>; }
