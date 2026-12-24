import type { APIRoute } from 'astro'

import { SITE } from '../data/site'

const files = Object.keys(import.meta.glob('./**/*.astro'))
const dynamicRoute = files.find((file) => file.includes('['))

if (dynamicRoute)
  throw new Error(
    `The sitemap can't tell which pages ${dynamicRoute} makes. Add support for them to src/pages/sitemap.xml.ts`,
  )

/** Every page except the 404 one, by the path of its file */
const urls = files
  .map((file) => file.slice(1).replace(/(?:\/index)?\.astro$/, '/'))
  .filter((path) => path !== '/404/')
  // `URL` encodes everything else that XML doesn't allow in a text
  .map((path) => new URL(path, SITE.homepage).href.replaceAll('&', '&amp;'))

/** Written by hand, because `@astrojs/sitemap` can't output a single `/sitemap.xml` */
export const GET: APIRoute = () => {
  const lastModified = new Date().toISOString()
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">',
    ...urls.map(
      (url) =>
        `<url><loc>${url}</loc><lastmod>${lastModified}</lastmod><changefreq>weekly</changefreq><priority>0.5</priority></url>`,
    ),
    '</urlset>',
  ].join('')

  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } })
}
