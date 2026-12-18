import { Link, useLocation } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { Seo } from '../components/Seo';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';

export function LegalPage() {
  const { pathname } = useLocation();
  const { settings } = useAppData();
  const { t } = useUi();
  const privacy = pathname.includes('confidentialite');
  const interpolate = (key: string) => t(key).replace('{address}', settings.address).replace('{phone}', settings.phone).replaceAll('{email}', settings.email);
  return <main className="legal-page page-shell">
    <Seo title={privacy ? t('privacy') : t('legalTitle')} description={t('legalSeoTitle')} path={pathname} />
    <div className="container legal-container">
      <span className="eyebrow"><ShieldCheck size={15} />{t('legalInfoEyebrow')}</span>
      <h1>{privacy ? t('privacy') : t('legalTitle')}</h1>
      <p className="legal-updated">{t('lastUpdated')}</p>
      {privacy ? <>
        <h2>{t('privacyControllerTitle')}</h2><p>{interpolate('privacyControllerText')}</p>
        <h2>{t('privacyDataTitle')}</h2><p>{t('privacyDataText')}</p>
        <h2>{t('privacySecurityTitle')}</h2><p>{t('privacySecurityText')}</p>
        <h2>{t('privacyRightsTitle')}</h2><p>{interpolate('privacyRightsText')}</p>
        <h2>{t('privacyCookiesTitle')}</h2><p>{t('privacyCookiesText')}</p>
      </> : <>
        <h2>{t('legalPublisherTitle')}</h2>
        <p>{t('legalPublisherText')}<br />{settings.address}<br />{t('legalPhoneLabel')} : <a href={`tel:${settings.phone.replace(/\s/g, '')}`}>{settings.phone}</a><br />{t('legalEmailLabel')} : <a href={`mailto:${settings.email}`}>{settings.email}</a></p>
        <h2>{t('legalDirectorTitle')}</h2><p>{t('legalDirectorText')}</p>
        <h2>{t('legalHostingTitle')}</h2><p>{t('legalHostingText')}</p>
        <h2>{t('legalContentTitle')}</h2><p>{t('legalContentText')}</p>
        <h2>{t('propertyInfoTitle')}</h2><p>{t('propertyInfoText')}</p>
      </>}
      <div className="legal-footer"><Link className="button button--outline" to="/">{t('returnHome')}</Link><Link to={privacy ? '/mentions-legales' : '/confidentialite'}>{privacy ? t('legalTitle') : t('privacy')}</Link></div>
    </div>
  </main>;
}
