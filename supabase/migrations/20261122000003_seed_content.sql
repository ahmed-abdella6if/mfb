-- =====================================================================
-- M.F.B LLC – initial website content (official copy supplied by the client)
-- Everything below is editable from the Admin Dashboard afterwards.
-- =====================================================================

insert into public.site_settings (id, company_name, business_name, tagline, footer_text, nav_labels, hero, content, images, seo, social_links)
values (
  1,
  'M.F.B LLC',
  'M.F.B LLC – Business Solution',
  'Real estate lead generation & virtual assistants',
  'Business support solutions for U.S. real estate agents, brokerages, investors, wholesalers and real estate companies.',
  jsonb_build_object(
    'home', 'Home', 'about', 'About Us', 'services', 'Services', 'packages', 'Packages',
    'how_it_works', 'How It Works', 'faq', 'FAQ', 'contact', 'Contact', 'cta', 'Book a Call'
  ),
  jsonb_build_object(
    'eyebrow', 'Real estate lead generation & virtual assistants',
    'headline', 'Fill your calendar with real estate appointments, not busywork.',
    'description', 'M.F.B LLC gives U.S. real estate companies a dedicated team for cold calling, lead qualification, appointment setting and back-office support, so your agents spend their time on closings.',
    'primary_cta_label', 'Schedule a 15-Min Call',
    'primary_cta_href', '/book-a-call',
    'secondary_cta_label', 'Explore Our Services',
    'secondary_cta_href', '/services',
    'trust_points', jsonb_build_array('Built for U.S. real estate', 'Dedicated, trained callers', 'Appointments booked on your calendar')
  ),
  jsonb_build_object(
    'audiences', jsonb_build_array('Real Estate Agents', 'Real Estate Brokerages', 'Real Estate Investors', 'Real Estate Wholesalers', 'Real Estate Companies'),
    'services_preview', jsonb_build_object(
      'eyebrow', 'What we do',
      'headline', 'Four ways we help you grow',
      'description', 'Pick one service or combine them. Pricing is tailored to your volume, so tell us what you need and we''ll put together a quote on a quick call.'
    ),
    'packages_preview', jsonb_build_object(
      'eyebrow', 'Packages',
      'headline', 'Choose the support level that fits',
      'description', 'No hidden fees and no public price list. Book a short call, tell us your goals, and we''ll quote you.'
    ),
    'why_preview', jsonb_build_object(
      'eyebrow', 'Why M.F.B',
      'headline', 'A team that works like part of yours',
      'description', ''
    ),
    'process_preview', jsonb_build_object(
      'eyebrow', 'How it works',
      'headline', 'From first call to booked appointments',
      'description', ''
    ),
    'final_cta', jsonb_build_object(
      'headline', 'Ready to grow your real estate business?',
      'description', 'Book a short call, tell us your goals, and we''ll quote you.',
      'cta_label', 'Book Your Free 15-Minute Call',
      'cta_href', '/book-a-call'
    ),
    'about', jsonb_build_object(
      'eyebrow', 'About M.F.B LLC',
      'headline', 'Specialized business support for U.S. real estate companies',
      'intro', 'M.F.B LLC provides specialized business support solutions for U.S. real estate companies.',
      'body', 'We help real estate professionals reduce administrative workloads, generate qualified leads, manage prospect communication, and focus on closing deals.',
      'highlights_title', 'What sets our support apart',
      'highlights', jsonb_build_array(
        jsonb_build_object('title', 'Real estate-focused support', 'description', 'We only serve real estate, so our team understands your market, your terminology and your buyers and sellers.'),
        jsonb_build_object('title', 'Dedicated virtual assistants and trained callers', 'description', 'Your account is handled by a dedicated team that follows your approved scripts and qualification criteria.'),
        jsonb_build_object('title', 'Lead qualification and appointment setting', 'description', 'Qualified prospects are booked directly on your calendar.'),
        jsonb_build_object('title', 'Flexible support based on business needs', 'description', 'Start with one assistant and grow to a full team as your pipeline grows.'),
        jsonb_build_object('title', 'Transparent reporting and communication', 'description', 'You see call activity, qualified leads and booked appointments, so you always know what you''re getting.')
      ),
      'audiences_title', 'Who we work with'
    ),
    'services_page', jsonb_build_object(
      'eyebrow', 'Services',
      'headline', 'Our Services',
      'description', 'Comprehensive real estate support solutions designed to help your business generate leads, manage prospects, and operate more efficiently.'
    ),
    'packages_page', jsonb_build_object(
      'note', 'Pricing is customized for each client. Book a free 15-minute call and you''ll get a clear proposal.'
    ),
    'how_it_works_page', jsonb_build_object(
      'eyebrow', 'How it works',
      'headline', 'From first call to booked appointments',
      'description', 'A simple four-step process to get your dedicated team up and running.'
    ),
    'why_page', jsonb_build_object(
      'eyebrow', 'Why M.F.B',
      'headline', 'A team that works like part of yours'
    ),
    'faq_page', jsonb_build_object(
      'eyebrow', 'FAQ',
      'headline', 'Common questions',
      'description', 'Still have a question? Book a free 15-minute call and we''ll give you straight answers.'
    ),
    'contact', jsonb_build_object(
      'eyebrow', 'Contact',
      'headline', 'Let''s talk about your business',
      'intro', 'Whether you need one virtual assistant or a full calling team, the fastest way to get started is a free 15-minute consultation.',
      'how_to_reach', 'Book a call using our booking form and we''ll confirm your meeting by email, usually within one business day. You can also reach us directly using the contact details on this page.'
    ),
    'booking', jsonb_build_object(
      'eyebrow', 'Free consultation',
      'headline', 'Book your free 15-minute call',
      'description', 'Tell us a bit about your business and when you''re free. We''ll confirm your meeting by email, usually within one business day, and prepare a quote for your needs.',
      'trust_points', jsonb_build_array('No obligation', 'Tailored pricing', 'Straight answers, no pressure'),
      'submit_label', 'Request My Call',
      'consent_text', 'I agree to be contacted by M.F.B LLC about my request by email or phone. See our Privacy Policy.',
      'success_title', 'Thank you — we''ve received your request',
      'success_message', 'Your request has been sent to our team. We''ll review it and email you to confirm a meeting time, usually within one business day. Your call is not confirmed until you hear from us.'
    )
  ),
  jsonb_build_object(
    'hero',     'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80',
    'about',    'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
    'services', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80',
    'process',  'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80',
    'contact',  'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80',
    'cta',      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1800&q=80'
  ),
  jsonb_build_object(
    'home',          jsonb_build_object('title', 'M.F.B LLC – Real Estate Lead Generation & Virtual Assistants', 'description', 'M.F.B LLC gives U.S. real estate companies a dedicated team for cold calling, lead qualification, appointment setting and back-office support.'),
    'about',         jsonb_build_object('title', 'About Us | M.F.B LLC', 'description', 'M.F.B LLC provides specialized business support solutions for U.S. real estate companies.'),
    'services',      jsonb_build_object('title', 'Our Services | M.F.B LLC', 'description', 'Real estate virtual assistants, lead generation, cold calling and customer service for U.S. real estate businesses.'),
    'packages',      jsonb_build_object('title', 'Packages & Pricing | M.F.B LLC', 'description', 'Choose the support level that fits. No hidden fees and no public price list — book a short call and we''ll quote you.'),
    'how-it-works',  jsonb_build_object('title', 'How It Works | M.F.B LLC', 'description', 'From first call to booked appointments: book a call, get a tailored quote, we onboard and train, appointments start landing.'),
    'why-mfb',       jsonb_build_object('title', 'Why M.F.B | M.F.B LLC', 'description', 'A team that works like part of yours — focused on real estate, transparent reporting, flexible and scalable.'),
    'faq',           jsonb_build_object('title', 'FAQ | M.F.B LLC', 'description', 'Answers to common questions about pricing, callers, appointments and getting started with M.F.B LLC.'),
    'contact',       jsonb_build_object('title', 'Contact Us | M.F.B LLC', 'description', 'Get in touch with M.F.B LLC about real estate virtual assistant, lead generation, cold calling and customer service support.'),
    'book-a-call',   jsonb_build_object('title', 'Book a Free 15-Minute Call | M.F.B LLC', 'description', 'Tell us about your business and when you''re free. We''ll confirm your meeting by email and prepare a quote.'),
    'privacy-policy',jsonb_build_object('title', 'Privacy Policy | M.F.B LLC', 'description', 'How M.F.B LLC collects, uses and protects the information you share with us.')
  ),
  '{}'::jsonb
)
on conflict (id) do nothing;

insert into public.notification_settings (id, admin_notification_email, send_customer_confirmation)
values (1, null, true)
on conflict (id) do nothing;

-- Services --------------------------------------------------------------
insert into public.services (slug, title, short_title, summary, description, icon, features, benefits, sort_order, cta_label)
values
(
  'virtual-assistant',
  'Real Estate Virtual Assistant Services',
  'Virtual Assistant Services',
  'Reliable daily support: data entry, research, reporting and admin so your team stays focused on clients.',
  'Reliable daily support for your real estate business. Your dedicated virtual assistant takes on data entry, research, reporting and administrative work, so your team stays focused on clients and closings.',
  'clipboard-list',
  jsonb_build_array('Cold Calling & Outreach', 'Lead Qualification', 'Appointment Setting', 'Data Entry & Management', 'Research & Reporting'),
  jsonb_build_array(
    'Your team stays focused on clients, not busywork',
    'A dedicated assistant who learns your scripts, target areas and calendar rules',
    'Start with one assistant and grow to a full team as your pipeline grows'
  ),
  1, 'Schedule a 15-Min Call'
),
(
  'lead-generation',
  'Real Estate Lead Generation',
  'Lead Generation',
  'Targeted outreach that finds motivated owners, buyers and sellers and hands you qualified prospects.',
  'Targeted outreach that finds motivated owners, buyers and sellers. We qualify every prospect against your criteria and hand you the ones worth your time, booked directly on your calendar.',
  'target',
  jsonb_build_array('Targeted outreach', 'Motivated owners, buyers and sellers', 'Lead qualification against your criteria', 'Qualified prospects handed to your team', 'Appointments booked on your calendar'),
  jsonb_build_array(
    'We only serve real estate, so we understand your market and terminology',
    'Transparent reporting on call activity, qualified leads and booked appointments',
    'Activity can be logged in your CRM so everything stays in one place'
  ),
  2, 'Schedule a 15-Min Call'
),
(
  'cold-calling',
  'Real Estate Cold Calling',
  'Cold Calling',
  'Professional callers working your lists with clear scripts, objection handling and consistent follow-up.',
  'Professional callers working your lists with clear scripts, objection handling and consistent follow-up. Trained callers are dedicated to your account and follow your approved scripts and qualification criteria.',
  'phone-call',
  jsonb_build_array('Trained callers dedicated to your account', 'Working your lists', 'Clear, approved scripts', 'Objection handling', 'Consistent follow-up'),
  jsonb_build_array(
    'Callers follow your approved scripts and qualification criteria',
    'Appointments go directly onto your calendar',
    'You see call activity, qualified leads and booked appointments'
  ),
  3, 'Schedule a 15-Min Call'
),
(
  'customer-service',
  'Customer Service',
  'Customer Service',
  'Friendly, responsive support for your clients and prospects by phone and email, so no one is left waiting.',
  'Friendly, responsive support for your clients and prospects by phone and email, so no one is left waiting and every inquiry gets a timely, professional reply.',
  'messages-square',
  jsonb_build_array('Phone support', 'Email support', 'Support for clients and prospects', 'Friendly, responsive communication'),
  jsonb_build_array(
    'No one is left waiting',
    'A team that works like part of yours',
    'Flexible and scalable as your business grows'
  ),
  4, 'Schedule a 15-Min Call'
)
on conflict (slug) do nothing;

-- Packages --------------------------------------------------------------
with p as (
  insert into public.packages (slug, name, description, badge, perfect_for, cta_label, cta_href, is_featured, sort_order)
  values
    ('virtual-assistant', 'Virtual Assistant',
     'Front-line lead generation: cold calling, qualifying prospects, and booking appointments directly on your calendar.',
     null, null, 'Schedule 15-Min Call', '/book-a-call', false, 1),
    ('acquisition', 'Acquisition',
     'Deal-closing support: CRM management, follow-up sequences, negotiation assistance, and pipeline oversight.',
     'Popular', null, 'Schedule 15-Min Call', '/book-a-call', true, 2),
    ('enterprise', 'Enterprise',
     'Tailored solutions for businesses with unique or large-scale requirements.',
     'Customizable', 'Teams needing 10+ VAs, custom scripts, specialized training, or dedicated account management.',
     'Get Custom Quote', '/book-a-call', false, 3)
  on conflict (slug) do nothing
  returning id, slug
)
insert into public.package_features (package_id, label, sort_order)
select p.id, f.label, f.ord
from p
join (values
  ('virtual-assistant', 'Cold Calling & Outreach', 1),
  ('virtual-assistant', 'Lead Qualification', 2),
  ('virtual-assistant', 'Appointment Setting', 3),
  ('virtual-assistant', 'Data Entry & Management', 4),
  ('virtual-assistant', 'Research & Reporting', 5),
  ('acquisition', 'CRM Management', 1),
  ('acquisition', 'Follow-up Sequences', 2),
  ('acquisition', 'Deal Negotiation Support', 3),
  ('acquisition', 'Pipeline Tracking', 4),
  ('acquisition', 'Contract Coordination', 5),
  ('acquisition', 'Closing Support', 6),
  ('enterprise', '10+ Dedicated VAs', 1),
  ('enterprise', 'Custom Workflow Design', 2),
  ('enterprise', 'Priority Support', 3),
  ('enterprise', 'Volume Discounts', 4),
  ('enterprise', 'Advanced Reporting', 5),
  ('enterprise', 'Multi-Account Management', 6),
  ('enterprise', 'Flexible Hours & Scaling', 7),
  ('enterprise', 'Strategic Consultation', 8)
) as f(slug, label, ord) on f.slug = p.slug;

-- How it works -------------------------------------------------------------
insert into public.process_steps (title, description, sort_order) values
  ('Book a 15-minute call', 'Tell us about your market, your team and what you want to achieve.', 1),
  ('Get a tailored quote', 'We scope the work around your goals and volume and send a clear proposal.', 2),
  ('We onboard and train', 'Your dedicated team learns your scripts, target areas and calendar rules.', 3),
  ('Appointments start landing', 'Qualified prospects are booked on your calendar, with reporting so you can see what''s working.', 4);

-- Why choose us -------------------------------------------------------------
insert into public.why_choose_us (title, description, icon, sort_order) values
  ('Focused on real estate', 'We only serve real estate, so our callers understand your market, your terminology and your buyers and sellers.', 'building-2', 1),
  ('Transparent reporting', 'You see call activity, qualified leads and booked appointments, so you always know what you''re getting.', 'bar-chart-3', 2),
  ('Flexible and scalable', 'Start with one assistant and grow to a full team as your pipeline grows. No long, complicated setup.', 'layers', 3);

-- FAQs -------------------------------------------------------------------
insert into public.faqs (question, answer, sort_order) values
  ('How much does it cost?', 'Pricing depends on the service, call volume and team size, so we quote each client individually. Book a free 15-minute call and you''ll get a clear proposal.', 1),
  ('Who will be calling my leads?', 'Trained callers dedicated to your account. They follow your approved scripts and qualification criteria.', 2),
  ('Do you work with U.S. real estate companies?', 'Yes. Our services are designed for U.S. real estate agents, brokerages, investors and wholesalers.', 3),
  ('Where do the appointments go?', 'Directly onto your calendar, and we can log activity in your CRM so everything stays in one place.', 4),
  ('Can I start small?', 'Absolutely. Many clients begin with a single assistant and scale up once they see results.', 5);

-- Privacy policy (starter text — review with legal counsel before launch) --------
insert into public.privacy_policy (id, title, intro, sections, effective_date)
values (
  1,
  'Privacy Policy',
  'This Privacy Policy explains how M.F.B LLC ("we", "us", "our") collects, uses and protects the information you provide when you visit our website or submit a request through it.',
  jsonb_build_array(
    jsonb_build_object('heading', 'Information we collect', 'body', 'When you submit our booking or contact form, we collect the information you choose to provide, such as your name, work email, phone number, company, the service you are interested in, team size, your preferred date, time and time zone, and any details you share about what you need help with. We also record that you agreed to be contacted and when.' || chr(10) || chr(10) || 'Like most websites, our hosting providers may automatically log basic technical information such as your browser type and the pages you visit.'),
    jsonb_build_object('heading', 'How we use your information', 'body', 'We use the information you provide to respond to your request, contact you by email or phone about it, schedule a consultation, and prepare a quote for your needs. We do not sell your personal information.'),
    jsonb_build_object('heading', 'How we share information', 'body', 'We share information only with service providers that help us operate our website and respond to you — for example, our database, hosting and email delivery providers — and only as needed to provide those services. We may also disclose information if required by law.'),
    jsonb_build_object('heading', 'Data retention', 'body', 'We keep your information for as long as needed to respond to your request and manage our business relationship with you, or as required by law.'),
    jsonb_build_object('heading', 'Your choices', 'body', 'You can ask us to access, correct or delete the personal information you have submitted, or ask us to stop contacting you, at any time by reaching out using the contact details on our Contact page.'),
    jsonb_build_object('heading', 'Security', 'body', 'We use reasonable technical and organizational measures to protect your information. Access to submitted requests is restricted to authorized staff.'),
    jsonb_build_object('heading', 'Changes to this policy', 'body', 'We may update this Privacy Policy from time to time. The latest version will always be available on this page.'),
    jsonb_build_object('heading', 'Contact us', 'body', 'If you have questions about this Privacy Policy, please contact us using the details on our Contact page.')
  ),
  current_date
)
on conflict (id) do nothing;
