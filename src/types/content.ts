export interface Hero {
  eyebrow: string;
  headline: string;
  description: string;
  primary_cta_label: string;
  primary_cta_href: string;
  secondary_cta_label: string;
  secondary_cta_href: string;
  trust_points: string[];
}

export interface SectionCopy {
  eyebrow?: string;
  headline: string;
  description?: string;
}

export interface Highlight {
  title: string;
  description: string;
}

export interface SiteCopy {
  audiences: string[];
  services_preview: SectionCopy;
  packages_preview: SectionCopy;
  why_preview: SectionCopy;
  process_preview: SectionCopy;
  final_cta: { headline: string; description?: string; cta_label: string; cta_href: string };
  about: SectionCopy & {
    intro: string;
    body: string;
    highlights_title: string;
    highlights: Highlight[];
    audiences_title: string;
  };
  services_page: SectionCopy;
  packages_page: { note: string };
  how_it_works_page: SectionCopy;
  why_page: SectionCopy;
  faq_page: SectionCopy;
  contact: SectionCopy & { intro: string; how_to_reach: string };
  booking: SectionCopy & {
    trust_points: string[];
    submit_label: string;
    consent_text: string;
    success_title: string;
    success_message: string;
  };
}

export interface NavLabels {
  home: string;
  about: string;
  services: string;
  packages: string;
  how_it_works: string;
  faq: string;
  contact: string;
  cta: string;
}

export interface SocialLinks {
  linkedin?: string;
  facebook?: string;
  instagram?: string;
  x?: string;
  youtube?: string;
}

export const SEO_PAGES = [
  { key: 'home', label: 'Home', path: '/' },
  { key: 'about', label: 'About Us', path: '/about' },
  { key: 'services', label: 'Services', path: '/services' },
  { key: 'packages', label: 'Packages', path: '/packages' },
  { key: 'how-it-works', label: 'How It Works', path: '/how-it-works' },
  { key: 'why-mfb', label: 'Why M.F.B', path: '/why-mfb' },
  { key: 'faq', label: 'FAQ', path: '/faq' },
  { key: 'contact', label: 'Contact', path: '/contact' },
  { key: 'book-a-call', label: 'Book a Call', path: '/book-a-call' },
  { key: 'privacy-policy', label: 'Privacy Policy', path: '/privacy-policy' },
] as const;

export type SeoKey = (typeof SEO_PAGES)[number]['key'];

export interface SeoEntry {
  title: string;
  description: string;
}

export interface SiteImages {
  hero?: string;
  about?: string;
  services?: string;
  process?: string;
  contact?: string;
  cta?: string;
}

export interface SiteSettings {
  id: number;
  company_name: string;
  business_name: string;
  tagline: string | null;
  logo_url: string | null;
  contact_email: string | null;
  phone: string | null;
  address: string | null;
  business_hours: string | null;
  footer_text: string | null;
  social_links: SocialLinks;
  nav_labels: NavLabels;
  hero: Hero;
  content: SiteCopy;
  images: SiteImages;
  seo: Partial<Record<SeoKey, SeoEntry>>;
  updated_at?: string;
}

export interface Service {
  id: string;
  slug: string;
  title: string;
  short_title: string | null;
  summary: string;
  description: string;
  icon: string;
  features: string[];
  benefits: string[];
  image_url: string | null;
  cta_label: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface PackageFeature {
  id: string;
  package_id: string;
  label: string;
  sort_order: number;
}

export interface Package {
  id: string;
  slug: string;
  name: string;
  description: string;
  badge: string | null;
  perfect_for: string | null;
  cta_label: string;
  cta_href: string;
  price_label: string | null;
  show_price: boolean;
  is_featured: boolean;
  sort_order: number;
  is_active: boolean;
  package_features: PackageFeature[];
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
  sort_order: number;
  is_active: boolean;
}

export interface WhyItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  sort_order: number;
  is_active: boolean;
}

export interface PolicySection {
  heading: string;
  body: string;
}

export interface PrivacyPolicy {
  id: number;
  title: string;
  intro: string;
  sections: PolicySection[];
  effective_date: string | null;
  updated_at?: string;
}

export interface SiteContent {
  settings: SiteSettings;
  services: Service[];
  packages: Package[];
  steps: ProcessStep[];
  why: WhyItem[];
  faqs: Faq[];
  privacy: PrivacyPolicy;
  promotions: Promotion[];
}

export const PROMO_PAGES = [
  { value: 'home', label: 'Home page section' },
  { value: 'packages', label: 'Packages page banner & package badges' },
  { value: 'services', label: 'Services page banner' },
  { value: 'service_pages', label: 'Selected service pages' },
  { value: 'book_a_call', label: 'Book a Call page note' },
] as const;

export type PromoPage = (typeof PROMO_PAGES)[number]['value'];

export interface Promotion {
  id: string;
  slug: string;
  name: string;
  eyebrow: string | null;
  headline: string;
  description: string;
  occasions: string[];
  expiration_message: string | null;
  terms_note: string | null;
  cta_label: string;
  cta_href: string;
  starts_at: string | null;
  ends_at: string;
  show_countdown: boolean;
  auto_hide_after_expiry: boolean;
  show_announcement_bar: boolean;
  announcement_text: string | null;
  display_pages: PromoPage[];
  badge_label: string | null;
  badge_package_slugs: string[];
  service_slugs: string[];
  sort_order: number;
  is_active: boolean;
  updated_at?: string;
}
