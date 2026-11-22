import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';
import { SiteContentProvider } from './hooks/useSiteContent';
import { ToastProvider } from './components/common/Toast';
import './styles/index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <SiteContentProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </SiteContentProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>,
);
