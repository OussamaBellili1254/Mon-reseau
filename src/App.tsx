import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { UiProvider, useUi } from './context/UiContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { CookieConsent } from './components/CookieConsent';
import { WhatsAppButton } from './components/WhatsAppButton';
import { Seo } from './components/Seo';
import { ArrowLeft } from 'lucide-react';

const HomePage = lazy(() => import('./pages/HomePage').then((module) => ({ default: module.HomePage })));
const FavoritesPage = lazy(() => import('./pages/FavoritesPage').then((module) => ({ default: module.FavoritesPage })));
const PropertiesPage = lazy(() => import('./pages/PropertiesPage').then((module) => ({ default: module.PropertiesPage })));
const PropertyDetailPage = lazy(() => import('./pages/PropertyDetailPage').then((module) => ({ default: module.PropertyDetailPage })));
const OwnerPage = lazy(() => import('./pages/OwnerPage').then((module) => ({ default: module.OwnerPage })));
const ContactPage = lazy(() => import('./pages/ContactPage').then((module) => ({ default: module.ContactPage })));
const AboutPage = lazy(() => import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((module) => ({ default: module.LegalPage })));
const AdminPage = lazy(() => import('./pages/AdminPage').then((module) => ({ default: module.AdminPage })));

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => { if (!hash) window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior }); }, [pathname, hash]);
  return null;
}

function NotFoundPage() {
  const { t } = useUi();
  return <main className="not-found-page page-shell"><Seo title={t('pageNotFound')} description={t('notFoundPageText')} /><span className="not-found-page__number">404</span><span className="eyebrow"><span />{t('pageNotFound')}</span><h1>{t('notFoundAddress')}</h1><p>{t('notFoundPageText')}</p><Link className="button button--navy" to="/"><ArrowLeft size={16} />{t('returnHome')}</Link></main>;
}

function BuyRedirect() { return <Navigate to="/biens?transaction=sale" replace />; }
function RentRedirect() { return <Navigate to="/biens?transaction=rent" replace />; }

function AppRoutes() {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  return <>
    <ScrollToTop />
    {!isAdmin && <Header />}
    <Suspense fallback={<div className="route-loading" aria-label="Chargement de la page"><span className="loader-ring" /></div>}>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/biens" element={<PropertiesPage />} />
      <Route path="/favoris" element={<FavoritesPage />} />
      <Route path="/acheter" element={<BuyRedirect />} />
      <Route path="/louer" element={<RentRedirect />} />
      <Route path="/bien/:slug" element={<PropertyDetailPage />} />
      <Route path="/vendre" element={<OwnerPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/a-propos" element={<AboutPage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/mentions-legales" element={<LegalPage />} />
      <Route path="/confidentialite" element={<LegalPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
    </Suspense>
    {!isAdmin && <><Footer /><WhatsAppButton /><CookieConsent /></>}
  </>;
}

export default function App() {
  return <BrowserRouter><UiProvider><AppProvider><AppRoutes /></AppProvider></UiProvider></BrowserRouter>;
}
