import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Header } from './Header';
import { AnnouncementBar } from '../promotions/Promo';
import { Footer } from './Footer';
import { PageLoader } from '../common/States';
import { useSiteContent } from '../../hooks/useSiteContent';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
}

export function PublicLayout() {
  const { status } = useSiteContent();
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col">
      <ScrollToTop />
      <AnnouncementBar />
      <Header />
      <main id="main" className="flex-1">
        {status === 'loading' ? (
          <PageLoader />
        ) : (
          <div key={pathname} className="animate-fade-in">
            <Outlet />
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
