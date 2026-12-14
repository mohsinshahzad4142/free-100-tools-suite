import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Navbar } from '@/src/components/Navbar';
import { Footer } from '@/src/components/Footer';

const HomePage = lazy(() => import('@/src/pages/HomePage'));
const AllToolsPage = lazy(() => import('@/src/pages/AllToolsPage'));
const CategoryPage = lazy(() => import('@/src/pages/CategoryPage'));
const ToolDetailPage = lazy(() => import('@/src/pages/ToolDetailPage'));
const AboutPage = lazy(() => import('@/src/pages/AboutPage'));
const ContactPage = lazy(() => import('@/src/pages/ContactPage'));
const NotFoundPage = lazy(() => import('@/src/pages/NotFoundPage'));
const PrivacyPolicyPage = lazy(() =>
  import('@/src/pages/LegalPages').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsOfServicePage = lazy(() =>
  import('@/src/pages/LegalPages').then((m) => ({ default: m.TermsOfServicePage }))
);
const DisclaimerPage = lazy(() =>
  import('@/src/pages/LegalPages').then((m) => ({ default: m.DisclaimerPage }))
);
const CookiePolicyPage = lazy(() =>
  import('@/src/pages/LegalPages').then((m) => ({ default: m.CookiePolicyPage }))
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PageFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 py-16">
      <div className="h-8 w-64 rounded bg-slate-200 dark:bg-slate-800 animate-pulse mb-4" />
      <div className="h-48 rounded-xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/tools" element={<AllToolsPage />} />
              <Route path="/tools/:slug" element={<ToolDetailPage />} />
              <Route path="/category/:categorySlug" element={<CategoryPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
              <Route path="/terms-of-service" element={<TermsOfServicePage />} />
              <Route path="/terms" element={<TermsOfServicePage />} />
              <Route path="/disclaimer" element={<DisclaimerPage />} />
              <Route path="/cookie-policy" element={<CookiePolicyPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
