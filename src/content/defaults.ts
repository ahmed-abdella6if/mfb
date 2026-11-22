/**
 * Official website copy supplied by M.F.B LLC.
 *
 * The live site reads all content from Supabase (editable in /admin). This
 * file mirrors the initial seed (supabase/migrations/*_seed_content.sql) and
 * is ONLY used as a safety net when the database cannot be reached, so the
 * public site never renders blank. It is not a replacement for the CMS.
 */
import type { SiteContent } from '../types/content';

const img = (id: string, w = 1600) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;

export const defaultContent: SiteContent = {
  settings: {
    id: 1,
    company_name: 'M.F.B LLC',
    business_name: 'M.F.B LLC – Business Solution',
    tagline: 'Real estate lead generation & virtual assistants',
    logo_url: null,
    contact_email: null,
    phone: null,
    address: null,
    business_hours: null,
    footer_text:
      'Business support solutions for U.S. real estate agents, brokerages, investors, wholesalers and real estate companies.',
    social_links: {},
    nav_labels: {
      home: 'Home', about: 'About Us', services: 'Services', packages: 'Packages',
      how_it_works: 'How It Works', faq: 'FAQ', contact: 'Contact', cta: 'Book a Call',
    },
    hero: {
      eyebrow: 'Real estate lead generation & virtual assistants',
      headline: 'Fill your calendar with real estate appointments, not busywork.',
      description:
        'M.F.B LLC gives U.S. real estate companies a dedicated team for cold calling, lead qualification, appointment setting and back-office support, so your agents spend their time on closings.',
      primary_cta_label: 'Schedule a 15-Min Call',
      primary_cta_href: '/book-a-call',
      secondary_cta_label: 'Explore Our Services',
      secondary_cta_href: '/services',
      trust_points: ['Built for U.S. real estate', 'Dedicated, trained callers', 'Appointments booked on your calendar'],
    },
    content: {
      audiences: ['Real Estate Agents', 'Real Estate Brokerages', 'Real Estate Investors', 'Real Estate Wholesalers', 'Real Estate Companies'],
      services_preview: {
        eyebrow: 'What we do',
        headline: 'Four ways we help you grow',
        description:
          "Pick one service or combine them. Pricing is tailored to your volume, so tell us what you need and we'll put together a quote on a quick call.",
      },
      packages_preview: {
        eyebrow: 'Packages',
        headline: 'Choose the support level that fits',
        description: "No hidden fees and no public price list. Book a short call, tell us your goals, and we'll quote you.",
      },
      why_preview: { eyebrow: 'Why M.F.B', headline: 'A team that works like part of yours', description: '' },
      process_preview: { eyebrow: 'How it works', headline: 'From first call to booked appointments', description: '' },
      final_cta: {
        headline: 'Ready to grow your real estate business?',
        description: "Book a short call, tell us your goals, and we'll quote you.",
        cta_label: 'Book Your Free 15-Minute Call',
        cta_href: '/book-a-call',
      },
      about: {
        eyebrow: 'About M.F.B LLC',
        headline: 'Specialized business support for U.S. real estate companies',
        intro: 'M.F.B LLC provides specialized business support solutions for U.S. real estate companies.',
        body: 'We help real estate professionals reduce administrative workloads, generate qualified leads, manage prospect communication, and focus on closing deals.',
        highlights_title: 'What sets our support apart',
        highlights: [
          { title: 'Real estate-focused support', description: 'We only serve real estate, so our team understands your market, your terminology and your buyers and sellers.' },
          { title: 'Dedicated virtual assistants and trained callers', description: 'Your account is handled by a dedicated team that follows your approved scripts and qualification criteria.' },
          { title: 'Lead qualification and appointment setting', description: 'Qualified prospects are booked directly on your calendar.' },
          { title: 'Flexible support based on business needs', description: 'Start with one assistant and grow to a full team as your pipeline grows.' },
          { title: 'Transparent reporting and communication', description: "You see call activity, qualified leads and booked appointments, so you always know what you're getting." },
        ],
        audiences_title: 'Who we work with',
      },
      services_page: {
        eyebrow: 'Services',
        headline: 'Our Services',
        description:
          'Comprehensive real estate support solutions designed to help your business generate leads, manage prospects, and operate more efficiently.',
      },
      packages_page: { note: "Pricing is customized for each client. Book a free 15-minute call and you'll get a clear proposal." },
      how_it_works_page: {
        eyebrow: 'How it works',
        headline: 'From first call to booked appointments',
        description: 'A simple four-step process to get your dedicated team up and running.',
      },
      why_page: { eyebrow: 'Why M.F.B', headline: 'A team that works like part of yours' },
      faq_page: {
        eyebrow: 'FAQ',
        headline: 'Common questions',
        description: "Still have a question? Book a free 15-minute call and we'll give you straight answers.",
      },
      contact: {
        eyebrow: 'Contact',
        headline: "Let's talk about your business",
        intro:
          'Whether you need one virtual assistant or a full calling team, the fastest way to get started is a free 15-minute consultation.',
        how_to_reach:
          "Book a call using our booking form and we'll confirm your meeting by email, usually within one business day. You can also reach us directly using the contact details on this page.",
      },
      booking: {
        eyebrow: 'Free consultation',
        headline: 'Book your free 15-minute call',
        description:
          "Tell us a bit about your business and when you're free. We'll confirm your meeting by email, usually within one business day, and prepare a quote for your needs.",
        trust_points: ['No obligation', 'Tailored pricing', 'Straight answers, no pressure'],
        submit_label: 'Request My Call',
        consent_text: 'I agree to be contacted by M.F.B LLC about my request by email or phone. See our Privacy Policy.',
        success_title: "Thank you — we've received your request",
        success_message:
          "Your request has been sent to our team. We'll review it and email you to confirm a meeting time, usually within one business day. Your call is not confirmed until you hear from us.",
      },
    },
    images: {
      hero: img('photo-1600585154340-be6161a56a0c', 1800),
      about: img('photo-1497366216548-37526070297c'),
      services: img('photo-1486406146926-c627a92ad1ab'),
      process: img('photo-1522071820081-009f0129c71c'),
      contact: img('photo-1560518883-ce09059eeffa'),
      cta: img('photo-1564013799919-ab600027ffc6', 1800),
    },
    seo: {
      home: { title: 'M.F.B LLC – Real Estate Lead Generation & Virtual Assistants', description: 'M.F.B LLC gives U.S. real estate companies a dedicated team for cold calling, lead qualification, appointment setting and back-office support.' },
      about: { title: 'About Us | M.F.B LLC', description: 'M.F.B LLC provides specialized business support solutions for U.S. real estate companies.' },
      services: { title: 'Our Services | M.F.B LLC', description: 'Real estate virtual assistants, lead generation, cold calling and customer service for U.S. real estate businesses.' },
      packages: { title: 'Packages & Pricing | M.F.B LLC', description: "Choose the support level that fits. No hidden fees and no public price list — book a short call and we'll quote you." },
      'how-it-works': { title: 'How It Works | M.F.B LLC', description: 'From first call to booked appointments: book a call, get a tailored quote, we onboard and train, appointments start landing.' },
      'why-mfb': { title: 'Why M.F.B | M.F.B LLC', description: 'A team that works like part of yours — focused on real estate, transparent reporting, flexible and scalable.' },
      faq: { title: 'FAQ | M.F.B LLC', description: 'Answers to common questions about pricing, callers, appointments and getting started with M.F.B LLC.' },
      contact: { title: 'Contact Us | M.F.B LLC', description: 'Get in touch with M.F.B LLC about real estate virtual assistant, lead generation, cold calling and customer service support.' },
      'book-a-call': { title: 'Book a Free 15-Minute Call | M.F.B LLC', description: "Tell us about your business and when you're free. We'll confirm your meeting by email and prepare a quote." },
      'privacy-policy': { title: 'Privacy Policy | M.F.B LLC', description: 'How M.F.B LLC collects, uses and protects the information you share with us.' },
    },
  },
  services: [
    {
      id: 'virtual-assistant', slug: 'virtual-assistant', title: 'Real Estate Virtual Assistant Services', short_title: 'Virtual Assistant Services',
      summary: 'Reliable daily support: data entry, research, reporting and admin so your team stays focused on clients.',
      description: 'Reliable daily support for your real estate business. Your dedicated virtual assistant takes on data entry, research, reporting and administrative work, so your team stays focused on clients and closings.',
      icon: 'clipboard-list',
      features: ['Cold Calling & Outreach', 'Lead Qualification', 'Appointment Setting', 'Data Entry & Management', 'Research & Reporting'],
      benefits: ['Your team stays focused on clients, not busywork', 'A dedicated assistant who learns your scripts, target areas and calendar rules', 'Start with one assistant and grow to a full team as your pipeline grows'],
      image_url: null, cta_label: 'Schedule a 15-Min Call', sort_order: 1, is_active: true,
    },
    {
      id: 'lead-generation', slug: 'lead-generation', title: 'Real Estate Lead Generation', short_title: 'Lead Generation',
      summary: 'Targeted outreach that finds motivated owners, buyers and sellers and hands you qualified prospects.',
      description: 'Targeted outreach that finds motivated owners, buyers and sellers. We qualify every prospect against your criteria and hand you the ones worth your time, booked directly on your calendar.',
      icon: 'target',
      features: ['Targeted outreach', 'Motivated owners, buyers and sellers', 'Lead qualification against your criteria', 'Qualified prospects handed to your team', 'Appointments booked on your calendar'],
      benefits: ['We only serve real estate, so we understand your market and terminology', 'Transparent reporting on call activity, qualified leads and booked appointments', 'Activity can be logged in your CRM so everything stays in one place'],
      image_url: null, cta_label: 'Schedule a 15-Min Call', sort_order: 2, is_active: true,
    },
    {
      id: 'cold-calling', slug: 'cold-calling', title: 'Real Estate Cold Calling', short_title: 'Cold Calling',
      summary: 'Professional callers working your lists with clear scripts, objection handling and consistent follow-up.',
      description: 'Professional callers working your lists with clear scripts, objection handling and consistent follow-up. Trained callers are dedicated to your account and follow your approved scripts and qualification criteria.',
      icon: 'phone-call',
      features: ['Trained callers dedicated to your account', 'Working your lists', 'Clear, approved scripts', 'Objection handling', 'Consistent follow-up'],
      benefits: ['Callers follow your approved scripts and qualification criteria', 'Appointments go directly onto your calendar', 'You see call activity, qualified leads and booked appointments'],
      image_url: null, cta_label: 'Schedule a 15-Min Call', sort_order: 3, is_active: true,
    },
    {
      id: 'customer-service', slug: 'customer-service', title: 'Customer Service', short_title: 'Customer Service',
      summary: 'Friendly, responsive support for your clients and prospects by phone and email, so no one is left waiting.',
      description: 'Friendly, responsive support for your clients and prospects by phone and email, so no one is left waiting and every inquiry gets a timely, professional reply.',
      icon: 'messages-square',
      features: ['Phone support', 'Email support', 'Support for clients and prospects', 'Friendly, responsive communication'],
      benefits: ['No one is left waiting', 'A team that works like part of yours', 'Flexible and scalable as your business grows'],
      image_url: null, cta_label: 'Schedule a 15-Min Call', sort_order: 4, is_active: true,
    },
  ],
  packages: [
    pkg('virtual-assistant', 'Virtual Assistant', 'Front-line lead generation: cold calling, qualifying prospects, and booking appointments directly on your calendar.', null, null, 'Schedule 15-Min Call', false, 1,
      ['Cold Calling & Outreach', 'Lead Qualification', 'Appointment Setting', 'Data Entry & Management', 'Research & Reporting']),
    pkg('acquisition', 'Acquisition', 'Deal-closing support: CRM management, follow-up sequences, negotiation assistance, and pipeline oversight.', 'Popular', null, 'Schedule 15-Min Call', true, 2,
      ['CRM Management', 'Follow-up Sequences', 'Deal Negotiation Support', 'Pipeline Tracking', 'Contract Coordination', 'Closing Support']),
    pkg('enterprise', 'Enterprise', 'Tailored solutions for businesses with unique or large-scale requirements.', 'Customizable',
      'Teams needing 10+ VAs, custom scripts, specialized training, or dedicated account management.', 'Get Custom Quote', false, 3,
      ['10+ Dedicated VAs', 'Custom Workflow Design', 'Priority Support', 'Volume Discounts', 'Advanced Reporting', 'Multi-Account Management', 'Flexible Hours & Scaling', 'Strategic Consultation']),
  ],
  steps: [
    { id: 's1', title: 'Book a 15-minute call', description: 'Tell us about your market, your team and what you want to achieve.', sort_order: 1, is_active: true },
    { id: 's2', title: 'Get a tailored quote', description: 'We scope the work around your goals and volume and send a clear proposal.', sort_order: 2, is_active: true },
    { id: 's3', title: 'We onboard and train', description: 'Your dedicated team learns your scripts, target areas and calendar rules.', sort_order: 3, is_active: true },
    { id: 's4', title: 'Appointments start landing', description: "Qualified prospects are booked on your calendar, with reporting so you can see what's working.", sort_order: 4, is_active: true },
  ],
  why: [
    { id: 'w1', title: 'Focused on real estate', description: 'We only serve real estate, so our callers understand your market, your terminology and your buyers and sellers.', icon: 'building-2', sort_order: 1, is_active: true },
    { id: 'w2', title: 'Transparent reporting', description: "You see call activity, qualified leads and booked appointments, so you always know what you're getting.", icon: 'bar-chart-3', sort_order: 2, is_active: true },
    { id: 'w3', title: 'Flexible and scalable', description: 'Start with one assistant and grow to a full team as your pipeline grows. No long, complicated setup.', icon: 'layers', sort_order: 3, is_active: true },
  ],
  faqs: [
    { id: 'f1', question: 'How much does it cost?', answer: "Pricing depends on the service, call volume and team size, so we quote each client individually. Book a free 15-minute call and you'll get a clear proposal.", sort_order: 1, is_active: true },
    { id: 'f2', question: 'Who will be calling my leads?', answer: 'Trained callers dedicated to your account. They follow your approved scripts and qualification criteria.', sort_order: 2, is_active: true },
    { id: 'f3', question: 'Do you work with U.S. real estate companies?', answer: 'Yes. Our services are designed for U.S. real estate agents, brokerages, investors and wholesalers.', sort_order: 3, is_active: true },
    { id: 'f4', question: 'Where do the appointments go?', answer: 'Directly onto your calendar, and we can log activity in your CRM so everything stays in one place.', sort_order: 4, is_active: true },
    { id: 'f5', question: 'Can I start small?', answer: 'Absolutely. Many clients begin with a single assistant and scale up once they see results.', sort_order: 5, is_active: true },
  ],
  // Mirror of the seeded campaign. Once Supabase is connected the database
  // version (editable in Admin → Promotional Campaigns) replaces this. It
  // still hides itself automatically after its end date.
  promotions: [
    {
      id: 'year-end-offers',
      slug: 'year-end-offers',
      name: 'Limited-Time Year-End Offers',
      eyebrow: 'Limited-Time Year-End Offers',
      headline: 'Close More Deals. Spend Less This Season.',
      description:
        'Celebrate the holiday season with exclusive savings on our real estate support services.\n\n' +
        'In celebration of Thanksgiving, Black Friday, and the final quarter of the year, M.F.B LLC is offering special discounted rates on selected service packages.\n\n' +
        "Whether you're looking for dedicated Virtual Assistants, Real Estate Cold Calling, or Lead Generation, now is the perfect time to scale your business for less.",
      occasions: ['Thanksgiving', 'Black Friday', 'Final Quarter', 'Year-End Business Offers'],
      expiration_message: 'These exclusive seasonal offers are available through December 31, 2026.',
      terms_note: 'Special rates apply to selected services and packages only. Your rate is confirmed in your custom quote.',
      cta_label: 'Claim Your Seasonal Offer',
      cta_href: '/book-a-call?offer=year-end-offers',
      starts_at: null,
      ends_at: '2027-01-01T04:59:59.000Z', // December 31, 2026, 11:59:59 PM Eastern
      show_countdown: true,
      auto_hide_after_expiry: true,
      show_announcement_bar: true,
      announcement_text: 'Limited-Time Year-End Offers: special rates on selected real estate support services.',
      display_pages: ['home', 'packages', 'services', 'service_pages', 'book_a_call'],
      badge_label: 'Seasonal Offer',
      badge_package_slugs: ['virtual-assistant'],
      service_slugs: ['virtual-assistant', 'cold-calling', 'lead-generation'],
      sort_order: 1,
      is_active: true,
    },
  ],
  privacy: {
    id: 1,
    title: 'Privacy Policy',
    intro: 'This Privacy Policy explains how M.F.B LLC ("we", "us", "our") collects, uses and protects the information you provide when you visit our website or submit a request through it.',
    sections: [
      { heading: 'Information we collect', body: 'When you submit our booking or contact form, we collect the information you choose to provide, such as your name, work email, phone number, company, the service you are interested in, team size, your preferred date, time and time zone, and any details you share about what you need help with. We also record that you agreed to be contacted and when.\n\nLike most websites, our hosting providers may automatically log basic technical information such as your browser type and the pages you visit.' },
      { heading: 'How we use your information', body: 'We use the information you provide to respond to your request, contact you by email or phone about it, schedule a consultation, and prepare a quote for your needs. We do not sell your personal information.' },
      { heading: 'How we share information', body: 'We share information only with service providers that help us operate our website and respond to you — for example, our database, hosting and email delivery providers — and only as needed to provide those services. We may also disclose information if required by law.' },
      { heading: 'Data retention', body: 'We keep your information for as long as needed to respond to your request and manage our business relationship with you, or as required by law.' },
      { heading: 'Your choices', body: 'You can ask us to access, correct or delete the personal information you have submitted, or ask us to stop contacting you, at any time by reaching out using the contact details on our Contact page.' },
      { heading: 'Security', body: 'We use reasonable technical and organizational measures to protect your information. Access to submitted requests is restricted to authorized staff.' },
      { heading: 'Changes to this policy', body: 'We may update this Privacy Policy from time to time. The latest version will always be available on this page.' },
      { heading: 'Contact us', body: 'If you have questions about this Privacy Policy, please contact us using the details on our Contact page.' },
    ],
    effective_date: null,
  },
};

function pkg(
  slug: string, name: string, description: string, badge: string | null, perfect_for: string | null,
  cta_label: string, is_featured: boolean, sort_order: number, features: string[],
) {
  return {
    id: slug, slug, name, description, badge, perfect_for, cta_label, cta_href: '/book-a-call',
    price_label: null, show_price: false, is_featured, sort_order, is_active: true,
    package_features: features.map((label, i) => ({ id: `${slug}-${i}`, package_id: slug, label, sort_order: i + 1 })),
  };
}
