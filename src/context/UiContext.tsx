import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { X, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { translate } from '../lib/translation';
import type { Locale } from '../types';
import { persist, readStored } from '../lib/utils';

type ToastTone = 'success' | 'error' | 'info';
interface ToastItem { id: string; message: string; tone: ToastTone; }
interface UiValue { locale: Locale; setLocale: (locale: Locale) => void; t: (key: string) => string; toast: (message: string, tone?: ToastTone) => void; }
const UiContext = createContext<UiValue | null>(null);

export function UiProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => readStored('mr-locale-v1', 'fr' as Locale));
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const setLocale = useCallback((next: Locale) => { setLocaleState(next); persist('mr-locale-v1', next); }, []);
  const toast = useCallback((message: string, tone: ToastTone = 'success') => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, message, tone }]);
    window.setTimeout(() => setToasts((current) => current.filter((item) => item.id !== id)), 4400);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const value = useMemo(() => ({ locale, setLocale, t: (key: string) => translate(locale, key), toast }), [locale, setLocale, toast]);
  return (
    <UiContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-relevant="additions">
        {toasts.map((item) => {
          const Icon = item.tone === 'success' ? CheckCircle2 : item.tone === 'error' ? AlertCircle : Info;
          return <div key={item.id} className={`toast toast--${item.tone}`} role="status"><Icon size={18} /><span>{item.message}</span><button type="button" className="toast__close" aria-label="Fermer" onClick={() => setToasts((current) => current.filter((toastItem) => toastItem.id !== item.id))}><X size={16} /></button></div>;
        })}
      </div>
    </UiContext.Provider>
  );
}

export function useUi() {
  const context = useContext(UiContext);
  if (!context) throw new Error('useUi must be used inside UiProvider');
  return context;
}
