// Writes dist/sitemap.xml after `vite build`, using VITE_SITE_URL.
// Services added later in the dashboard are reachable via /services; add
// them here too if you want them listed explicitly.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

function envFromFiles() {
  const out = {};
  for (const f of ['.env', '.env.local', '.env.production', '.env.production.local']) {
    if (!existsSync(f)) continue;
    for (const line of readFileSync(f, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) out[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    }
  }
  return out;
}

const site = (process.env.VITE_SITE_URL || envFromFiles().VITE_SITE_URL || '').replace(/\/$/, '');
if (!site) {
  console.warn('[sitemap] VITE_SITE_URL is not set — skipping sitemap.xml');
  process.exit(0);
}

const routes = [
  '/', '/about', '/services', '/services/virtual-assistant', '/services/lead-generation', '/services/cold-calling',
  '/services/customer-service', '/packages', '/how-it-works', '/why-mfb', '/faq', '/contact', '/book-a-call', '/privacy-policy',
];
const today = new Date().toISOString().slice(0, 10);
const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${site}${r === '/' ? '/' : r}</loc><lastmod>${today}</lastmod><priority>${r === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync('dist/sitemap.xml', xml);
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${site}/sitemap.xml\n`);
console.log(`[sitemap] wrote ${routes.length} URLs for ${site}`);
