import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useSettings } from '../../hooks/useSiteContent';
import type { SeoKey } from '../../types/content';

const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) ?? '').replace(/\/$/, '');

interface Props {
  page?: SeoKey;
  title?: string;
  description?: string;
  image?: string | null;
  noindex?: boolean;
}

/** Per-page <title>, meta description, canonical and Open Graph tags (editable in Website Settings → SEO). */
export function Seo({ page, title, description, image, noindex }: Props) {
  const settings = useSettings();
  const { pathname } = useLocation();
  const entry = page ? settings.seo[page] : undefined;
  const t = entry?.title || title || settings.business_name;
  const d = entry?.description || description || settings.footer_text || '';
  const url = SITE_URL ? `${SITE_URL}${pathname === '/' ? '' : pathname}` : undefined;
  const ogImage = image ?? settings.images.hero ?? undefined;

  return (
    <Helmet prioritizeSeoTags>
      <title>{t}</title>
      <meta name="description" content={d} />
      {url && <link rel="canonical" href={url} />}
      {noindex && <meta name="robots" content="noindex, nofollow" />}
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content={settings.business_name} />
      <meta property="og:title" content={t} />
      <meta property="og:description" content={d} />
      {url && <meta property="og:url" content={url} />}
      {ogImage && <meta property="og:image" content={ogImage} />}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={t} />
      <meta name="twitter:description" content={d} />
    </Helmet>
  );
}
