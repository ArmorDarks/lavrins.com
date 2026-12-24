import type { APIRoute } from 'astro'

import { SITE } from '../data/site'

/** Every page except the 404 one, by the path of its file */
const PATHS = Object.keys(import.meta.glob('./**/*.astro'))
  .map((file) => file.slice(1).replace(/(?:\/index)?\.astro$/, '/'))
  .filter((path) => path !== '/404/')

/** Written by hand, because `@astrojs/sitemap` can't output a single `/sitemap.xml` */
export const GET: APIRoute = () => {
  const lastModified = new Date().toISOString()
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">',
    ...PATHS.map(
      (path) =>
        `<url><loc>${SITE.homepage}${path}</loc><lastmod>${lastModified}</lastmod><changefreq>weekly</changefreq><priority>0.5</priority></url>`,
    ),
    '</urlset>',
  ].join('')

  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } })
}
