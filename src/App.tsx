import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { PublicLayout } from './components/layout/PublicLayout';
import { PageLoader } from './components/common/States';
import Home from './pages/Home';
import ServiceDetail from './pages/services/ServiceDetail';
import NotFound from './pages/NotFound';

// Public pages (code-split)
const About = lazy(() => import('./pages/About'));
const Services = lazy(() => import('./pages/Services'));
const VirtualAssistant = lazy(() => import('./pages/VirtualAssistant'));
const LeadGeneration = lazy(() => import('./pages/LeadGeneration'));
const ColdCalling = lazy(() => import('./pages/ColdCalling'));
const CustomerService = lazy(() => import('./pages/CustomerService'));
const Packages = lazy(() => import('./pages/Packages'));
const HowItWorks = lazy(() => import('./pages/HowItWorks'));
const WhyMFB = lazy(() => import('./pages/WhyMFB'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Contact = lazy(() => import('./pages/Contact'));
const BookCall = lazy(() => import('./pages/BookCall'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));

// Admin (separate bundle, separate layout)
const AdminApp = lazy(() => import('./admin/AdminApp'));

export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="services/virtual-assistant" element={<VirtualAssistant />} />
          <Route path="services/lead-generation" element={<LeadGeneration />} />
          <Route path="services/cold-calling" element={<ColdCalling />} />
          <Route path="services/customer-service" element={<CustomerService />} />
          {/* Services added later from the dashboard */}
          <Route path="services/:slug" element={<ServiceDetail />} />
          <Route path="packages" element={<Packages />} />
          <Route path="how-it-works" element={<HowItWorks />} />
          <Route path="why-mfb" element={<WhyMFB />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="contact" element={<Contact />} />
          <Route path="book-a-call" element={<BookCall />} />
          <Route path="privacy-policy" element={<PrivacyPolicy />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
