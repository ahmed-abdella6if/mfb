import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AuthProvider } from '../hooks/useAuth';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminLayout } from './layouts/AdminLayout';
import { PageLoader } from '../components/common/States';
import Login from './pages/Login';

const Overview = lazy(() => import('./pages/Overview'));
const Leads = lazy(() => import('./pages/Leads'));
const LeadDetails = lazy(() => import('./pages/LeadDetails'));
const ContentManager = lazy(() => import('./pages/ContentManager'));
const ServicesManager = lazy(() => import('./pages/ServicesManager'));
const PackagesManager = lazy(() => import('./pages/PackagesManager'));
const ProcessManager = lazy(() => import('./pages/ProcessManager'));
const WhyChooseUsManager = lazy(() => import('./pages/WhyChooseUsManager'));
const FAQManager = lazy(() => import('./pages/FAQManager'));
const Settings = lazy(() => import('./pages/Settings'));
const PrivacyPolicyManager = lazy(() => import('./pages/PrivacyPolicyManager'));
const PromotionsManager = lazy(() => import('./pages/PromotionsManager'));

/** Admin dashboard — independent of the public layout. Mounted at /admin/*. */
export default function AdminApp() {
  return (
    <AuthProvider>
      <Helmet>
        <title>Admin | M.F.B LLC</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route
              index
              element={
                <Suspense fallback={<PageLoader />}>
                  <Overview />
                </Suspense>
              }
            />
            {(
              [
                ['leads', <Leads />],
                ['leads/:id', <LeadDetails />],
                ['content', <ContentManager />],
                ['services', <ServicesManager />],
                ['packages', <PackagesManager />],
                ['how-it-works', <ProcessManager />],
                ['why-choose-us', <WhyChooseUsManager />],
                ['faqs', <FAQManager />],
                ['promotions', <PromotionsManager />],
                ['settings', <Settings />],
                ['privacy-policy', <PrivacyPolicyManager />],
              ] as const
            ).map(([path, el]) => (
              <Route key={path} path={path} element={<Suspense fallback={<PageLoader />}>{el}</Suspense>} />
            ))}
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  );
}
