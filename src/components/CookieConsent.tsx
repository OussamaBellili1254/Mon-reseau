import { useState } from 'react';
import { Cookie, X } from 'lucide-react';
import { persist, readStored } from '../lib/utils';
import { useUi } from '../context/UiContext';

export function CookieConsent() {
  const [accepted, setAccepted] = useState(() => readStored('mr-cookie-consent', false));
  const { t } = useUi();
  if (accepted) return null;
  const accept = () => { persist('mr-cookie-consent', true); setAccepted(true); };
  return <aside className="cookie-banner" aria-label={t('cookiePreferences')}><div className="cookie-banner__icon"><Cookie size={21} /></div><div className="cookie-banner__copy"><strong>{t('cookieTitle')}</strong><p>{t('cookieDescription')}</p></div><div className="cookie-banner__actions"><button className="button button--navy button--small" type="button" onClick={accept}>{t('cookieAccept')}</button><button className="cookie-banner__close" aria-label={t('close')} type="button" onClick={accept}><X size={17} /></button></div></aside>;
}
