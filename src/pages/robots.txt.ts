// /robots.txt: all pages may be crawled (hidden pages ask search engines themselves not to index
// them, with noindex), and this is where the sitemap is.
import type { APIRoute } from 'astro';
import { SITE_ORIGIN } from '../utils/site';

export const prerender = false;

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
