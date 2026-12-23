import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { type DefaultTreeAdapterTypes, parse } from 'parse5'
import { describe, expect, it } from 'vitest'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

const FILES = [
  '.htaccess',
  '404.html',
  '_astro/Base.[hash].css',
  'android-chrome-192x192.png',
  'android-chrome-512x512.png',
  'apple-touch-icon.png',
  'assets/images/social/facebook.png',
  'assets/images/social/twitter.png',
  'assets/images/works/CatBase-website-prototype.jpg',
  'assets/images/works/Fasenergo-website-iteration.jpg',
  'assets/images/works/Mortal-Online-landing.jpg',
  'assets/images/works/PWR-Radar-prototype.jpg',
  'assets/images/works/PWR-Radar-website.jpg',
  'assets/images/works/TGS-website-mindmap.jpg',
  'assets/images/works/Zelenka-ideation.jpg',
  'assets/images/works/Zelenka-new-order.jpg',
  'assets/images/works/Zelenka-order-flow.jpg',
  'assets/images/works/Zelenka-order-process.jpg',
  'assets/images/works/Zelenka-raw-wireframes.jpg',
  'assets/images/works/Zelenka-website.jpg',
  'assets/images/works/Zelenka-wireframes.jpg',
  'assets/images/works/archived/Bilbuch-website-mindmap.jpg',
  'assets/images/works/archived/Fasenergo-website.jpg',
  'assets/images/works/archived/PIB-ISTU-website.jpg',
  'assets/images/works/archived/PW-website-UX-sketch.jpg',
  'assets/images/works/archived/PWR-Radar-landing.jpg',
  'assets/images/works/archived/PWRawen-website-mockup.jpg',
  'assets/images/works/archived/TGS-website-prototype.jpg',
  'assets/images/works/archived/TGS-website.jpg',
  'assets/images/works/archived/cFosSpeed-data-structure-research.jpg',
  'assets/images/works/cFosSpeed-landing.jpg',
  'browserconfig.xml',
  'cdn-vampires/index.html',
  'favicon-16x16.png',
  'favicon-32x32.png',
  'favicon.ico',
  'humans.txt',
  'index.html',
  'manifest.json',
  'mstile-310x150.png',
  'mstile-310x310.png',
  'robots.txt',
  'safari-pinned-tab.svg',
  'sitemap.xml',
]

const PAGES = [
  {
    file: 'index.html',
    url: 'https://lavrins.com/',
    title: 'Sergii Lavrin — Design & Software Development',
    description: 'Personal website of Sergii Lavrin, a Product Designer & Software Developer',
  },
  {
    file: '404.html',
    url: 'https://lavrins.com/404.html',
    title: '404 — page not found',
    description: '404 — page not found',
  },
]

const readBuilt = (path: string) => readFileSync(DIST + path, 'utf8')

const listElements = (node: DefaultTreeAdapterTypes.ParentNode): DefaultTreeAdapterTypes.Element[] =>
  node.childNodes.flatMap((child) => ('tagName' in child ? [child, ...listElements(child)] : []))

const parsePage = (file: string) =>
  listElements(parse(readBuilt(file))).map((element) => ({
    tag: element.tagName,
    text: element.childNodes.map((child) => ('value' in child ? child.value : '')).join(''),
    attributes: Object.fromEntries(element.attrs.map(({ name, value }) => [name, value])) as Partial<Record<string, string>>,
  }))

describe('build output', () => {
  it('has exactly the expected files', () => {
    const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
      .filter((entry) => !entry.isDirectory())
      .map((entry) => `${entry.parentPath}/${entry.name}`.replace(/\/+/g, '/').slice(DIST.length))
      .map((path) => path.replace(/^(_astro\/\w+)\.[\w-]+\./, '$1.[hash].'))

    expect(files.toSorted()).toEqual(FILES.toSorted())
  })

  it('has no Git files', () => {
    const paths = readdirSync(DIST, { recursive: true, encoding: 'utf8' })

    expect(paths.filter((path) => path.split('/').includes('.git'))).toEqual([])
  })

  it('keeps the standalone /cdn-vampires/ page byte-identical', () => {
    const hash = createHash('sha256').update(readBuilt('cdn-vampires/index.html')).digest('hex')

    expect(hash).toBe('aae62dadd3bccfa7b5306226ead2d9624da44b9e8e7c3b388a624317ebbf9b1d')
  })
})

describe.each(PAGES)('$file', ({ file, url, title, description }) => {
  const elements = parsePage(file)

  const listMeta = (key: 'name' | 'property', prefix: string) =>
    elements
      .filter(({ tag, attributes }) => tag === 'meta' && attributes[key]?.startsWith(prefix))
      .map(({ attributes }) => [attributes[key], attributes['content']])

  const listLinks = (attribute: string, value: string) =>
    elements
      .filter(({ tag, attributes }) => tag === 'link' && attributes[attribute] === value)
      .map(({ attributes }) => attributes['href'])

  it('has title and description', () => {
    expect(elements.filter(({ tag }) => tag === 'title').map(({ text }) => text)).toEqual([title])
    expect(listMeta('name', 'description')).toEqual([['description', description]])
  })

  it('has canonical and alternate URLs', () => {
    const alternates = elements
      .filter(({ attributes }) => attributes['rel'] === 'alternate')
      .map(({ attributes }) => [attributes['hreflang'], attributes['href']])

    expect(listLinks('rel', 'canonical')).toEqual([url])
    expect(alternates).toEqual([['en-US', url], ['en', url]])
  })

  it('has Open Graph metadata', () => {
    expect(listMeta('property', 'og:')).toEqual([
      ['og:type', 'website'],
      ['og:site_name', 'Sergii Lavrin'],
      ['og:url', url],
      ['og:title', title],
      ['og:description', description],
      ['og:image', 'https://lavrins.com/assets/images/social/facebook.png'],
      ['og:locale', 'en_US'],
      ['og:locale:alternate', 'en_US'],
    ])
  })

  it('has Twitter Card metadata', () => {
    expect(listMeta('name', 'twitter:')).toEqual([
      ['twitter:card', 'summary'],
      ['twitter:site', '@ArmorDarks'],
      ['twitter:creator', '@ArmorDarks'],
      ['twitter:url', url],
      ['twitter:title', title],
      ['twitter:description', description],
      ['twitter:image', 'https://lavrins.com/assets/images/social/twitter.png'],
      ['twitter:image:alt', title],
    ])
  })

  it('links to profiles of the person', () => {
    expect(listLinks('property', 'sameAs')).toEqual([
      'https://github.com/ArmorDarks',
      'https://www.linkedin.com/in/lavrin/',
      'https://twitter.com/ArmorDarks',
      'https://www.facebook.com/serj.lavrinenko',
    ])
  })

  it('refers only to existing local files', () => {
    const paths = elements
      .filter(({ tag }) => tag !== 'a')
      .flatMap(({ attributes }) => [attributes['src'], attributes['href']])
      .filter((path) => path?.startsWith('/'))
      .map((path) => path?.slice(1))
    const files = readdirSync(DIST, { recursive: true, encoding: 'utf8' })

    expect(files).toEqual(expect.arrayContaining(paths))
  })

  it('renders React components only at build time', () => {
    expect(elements.filter(({ tag }) => tag.startsWith('astro-'))).toEqual([])
  })

  it('does not preload images', () => {
    expect(listLinks('rel', 'preload')).toEqual([])
  })

  it('does not contain the plain email address', () => {
    const contents = elements.flatMap(({ text, attributes }) => [text, ...Object.values(attributes)])

    expect(contents.filter((content) => content?.includes('hello@lavrins.com'))).toEqual([])
  })
})

describe('sitemap.xml', () => {
  const sitemap = readBuilt('sitemap.xml')

  it('lists only the main page', () => {
    const urls = [...sitemap.matchAll(/<url>(.*?)<\/url>/g)].map(([, url]) => url?.replace(/<lastmod>.*<\/lastmod>/, ''))

    expect(urls).toEqual([
      '<loc>https://lavrins.com/</loc><changefreq>weekly</changefreq><priority>0.5</priority>',
    ])
  })

  it('has the build time as the modification date', () => {
    const lastModified = /<lastmod>(.*)<\/lastmod>/.exec(sitemap)?.[1] ?? ''

    expect(new Date(lastModified).toISOString()).toBe(lastModified)
  })
})
