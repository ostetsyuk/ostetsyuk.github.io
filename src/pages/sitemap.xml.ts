import type { APIRoute } from 'astro';
import { langPath, loadCV } from '../lib/cv';

export const GET: APIRoute = () => {
  const { site_url } = loadCV().meta;
  const en = new URL(langPath('en'), site_url).href;
  const uk = new URL(langPath('ua'), site_url).href;
  const alternates = [
    `    <xhtml:link rel="alternate" hreflang="en" href="${en}"/>`,
    `    <xhtml:link rel="alternate" hreflang="uk" href="${uk}"/>`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${en}"/>`,
  ].join('\n');
  const urls = [en, uk].map((loc) => `  <url>\n    <loc>${loc}</loc>\n${alternates}\n  </url>`).join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
