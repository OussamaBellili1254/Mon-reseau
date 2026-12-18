import { MessageCircle } from 'lucide-react';
import { useAppData } from '../context/AppContext';
import { useUi } from '../context/UiContext';

export function WhatsAppButton() {
  const { settings } = useAppData();
  const { t } = useUi();
  return <a className="floating-whatsapp" href={`https://wa.me/${settings.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(t('whatsappMessage'))}`} target="_blank" rel="noreferrer" aria-label={t('whatsappAria')}><MessageCircle size={25} /><span>{t('whatsappAdvice')}</span></a>;
}
