import type { APIRoute } from 'astro';
import { loadCV } from '../lib/cv';

export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${loadCV().meta.site_url}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
