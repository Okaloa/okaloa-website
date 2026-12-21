// /sitemap.xml for search engines, built on each visit: the Homepage, the Privacy and Cookie Policy,
// and every page whose "Show this page" box is ticked in Sanity (a hidden page is left out by itself).
// Old Wix addresses are not listed: they only redirect (astro.config.mjs).
import type { APIRoute } from 'astro';
import { PAGE_PATHS, fetchHiddenPages, sanityClient } from '../utils/sanity';
import { SITE_ORIGIN } from '../utils/site';

export const prerender = false;

// Pages that are always shown, with their Sanity document
const ALWAYS_SHOWN: Record<string, string> = { home: '/', privacyPolicy: '/privacy-policy' };

export const GET: APIRoute = async () => {
  const pages = { ...ALWAYS_SHOWN, ...PAGE_PATHS };
  const [hidden, docs] = await Promise.all([
    fetchHiddenPages(),
    // When each page last changed in Sanity
    sanityClient.fetch(`*[_id in $ids]{_id, _updatedAt}`, { ids: Object.keys(pages) }).catch(() => []),
  ]);
  const updated = new Map<string, string>((docs || []).map((d: any) => [d._id, d._updatedAt]));

  const urls = Object.entries(pages)
    .filter(([, path]) => !hidden.includes(path))
    .map(([id, path]) => {
      const lastmod = updated.get(id) ? `<lastmod>${String(updated.get(id)).slice(0, 10)}</lastmod>` : '';
      return `  <url><loc>${SITE_ORIGIN}${path === '/' ? '/' : path}</loc>${lastmod}</url>`;
    });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
