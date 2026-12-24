import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { type DefaultTreeAdapterTypes, parse } from 'parse5'
import { describe, expect, it } from 'vitest'

import { WORKS } from '../src/views/home/Works/Works.data.ts'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))
const ARCHIVED_WORKS = fileURLToPath(
  new URL('../src/views/home/Works/images/archived/', import.meta.url),
)

const FILES = [
  '.htaccess',
  '404.html',
  '_astro/CatBase-website-prototype.[hash].jpg',
  '_astro/Fasenergo-website-iteration.[hash].jpg',
  '_astro/Mortal-Online-landing.[hash].jpg',
  '_astro/PWR-Radar-prototype.[hash].jpg',
  '_astro/PWR-Radar-website.[hash].jpg',
  '_astro/TGS-website-mindmap.[hash].jpg',
  '_astro/Zelenka-ideation.[hash].jpg',
  '_astro/Zelenka-new-order.[hash].jpg',
  '_astro/Zelenka-order-flow.[hash].jpg',
  '_astro/Zelenka-order-process.[hash].jpg',
  '_astro/Zelenka-raw-wireframes.[hash].jpg',
  '_astro/Zelenka-website.[hash].jpg',
  '_astro/Zelenka-wireframes.[hash].jpg',
  '_astro/cFosSpeed-landing.[hash].jpg',
  '_astro/style.[hash].css',
  'android-chrome-192x192.png',
  'android-chrome-512x512.png',
  'apple-touch-icon.png',
  'assets/images/social/facebook.png',
  'assets/images/social/twitter.png',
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
    description:
      'Personal website of Sergii Lavrin, a Product Designer & Software Developer',
    headings: ['Sergii Lavrin'],
    mainText: 'Open Source activity',
    links: [
      'https://github.com/ArmorDarks',
      'mailto:helloThateShould+nt.BetHere@ThateShould+nt.BetHerelavrins.com',
      'https://www.linkedin.com/in/lavrin/',
      'https://twitter.com/ArmorDarks',
      'https://github.com/ArmorDarks',
    ],
    // Vitest imports images by their paths in `src/`, only the build has the final URLs
    images: WORKS.map(({ image, title }) => [
      `/_astro/${basename(image, '.jpg')}.[hash].jpg`,
      title,
    ]),
    /** Unique parts of code of every script, in the order in which they run */
    scripts: ['pointerover'],
  },
  {
    file: '404.html',
    url: 'https://lavrins.com/404.html',
    title: '404 — page not found',
    description: '404 — page not found',
    headings: ['404'],
    mainText:
      '404 I tried hard, but did not find that page Maybe go to the main?',
    links: ['/'],
    images: [],
    scripts: [],
  },
]

type Element = DefaultTreeAdapterTypes.Element

const readBuilt = (path: string) => readFileSync(DIST + path, 'utf8')

const listFiles = () =>
  readdirSync(DIST, { recursive: true, withFileTypes: true })
    .filter((entry) => !entry.isDirectory())
    .map((entry) => relative(DIST, join(entry.parentPath, entry.name)))

const maskHash = (path: string) =>
  path.replace(/(_astro\/[\w-]+)\.[\w-]+\./, '$1.[hash].')

const hashFile = (path: string) =>
  createHash('sha256').update(readFileSync(path)).digest('hex')

const listElements = (node: DefaultTreeAdapterTypes.ParentNode): Element[] =>
  node.childNodes.flatMap((child) =>
    'tagName' in child ? [child, ...listElements(child)] : [],
  )

const getAttribute = (element: Element, name: string) =>
  element.attrs.find((attribute) => attribute.name === name)?.value

/** Text for screen readers, with a space between blocks, which are the only elements with line breaks around them */
const getText = (node: DefaultTreeAdapterTypes.ParentNode): string =>
  node.childNodes
    .map((child) => {
      if ('value' in child) return child.value

      if (
        !('tagName' in child) ||
        getAttribute(child, 'aria-hidden') === 'true'
      )
        return ''

      return ['span', 'a'].includes(child.tagName)
        ? getText(child)
        : ` ${getText(child)} `
    })
    .join('')
    .replace(/\s+/g, ' ')

describe('build output', () => {
  it('has exactly the expected files', () => {
    expect(listFiles().map(maskHash).toSorted()).toEqual(FILES.toSorted())
  })

  it('keeps the standalone /cdn-vampires/ page byte-identical', () => {
    expect(hashFile(`${DIST}cdn-vampires/index.html`)).toBe(
      'aae62dadd3bccfa7b5306226ead2d9624da44b9e8e7c3b388a624317ebbf9b1d',
    )
  })

  it('does not publish archived works', () => {
    const archived = readdirSync(ARCHIVED_WORKS, {
      recursive: true,
      encoding: 'utf8',
    }).filter((path) => /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(path))
    const published = new Set(listFiles().map((path) => hashFile(DIST + path)))

    expect(archived).not.toEqual([])
    // By content, because a published file could have any name
    expect(
      archived.filter((path) => published.has(hashFile(ARCHIVED_WORKS + path))),
    ).toEqual([])
  })

  it('has CSS which old browsers support', () => {
    const css = listFiles()
      .filter((path) => path.endsWith('.css'))
      .map(readBuilt)
      .join('')
    const queries = css.match(/@media[^{]+/g) ?? []

    expect(queries.join()).toContain('(min-width:')
    expect(queries.filter((query) => /[<>=]/.test(query))).toEqual([])
    // iOS Safari enlarges text in landscape without it, and supports only the prefixed property
    expect(css).toMatch(/[{;]-webkit-text-size-adjust:100%/)
  })
})

describe.each(PAGES)(
  '$file',
  ({
    file,
    url,
    title,
    description,
    headings,
    mainText,
    links,
    images,
    scripts,
  }) => {
    const elements = listElements(
      parse(readBuilt(file), { scriptingEnabled: false }),
    )

    const listByTag = (tagName: string) =>
      elements.filter((element) => element.tagName === tagName)

    const listMeta = (key: 'name' | 'property', prefix: string) =>
      listByTag('meta')
        .map((meta) => [getAttribute(meta, key), getAttribute(meta, 'content')])
        .filter(([name]) => name?.startsWith(prefix))

    const listLinks = (attribute: string, value: string) =>
      listByTag('link').filter(
        (link) => getAttribute(link, attribute) === value,
      )

    it('has title and description', () => {
      expect(listByTag('title').map(getText)).toEqual([title])
      expect(listMeta('name', 'description')).toEqual([
        ['description', description],
      ])
    })

    it('has canonical and alternate URLs', () => {
      expect(
        listLinks('rel', 'canonical').map((link) => getAttribute(link, 'href')),
      ).toEqual([url])
      expect(
        listLinks('rel', 'alternate').map((link) => [
          getAttribute(link, 'hreflang'),
          getAttribute(link, 'href'),
        ]),
      ).toEqual([
        ['en-US', url],
        ['en', url],
      ])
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
        [
          'twitter:image',
          'https://lavrins.com/assets/images/social/twitter.png',
        ],
        ['twitter:image:alt', title],
      ])
    })

    it('links to profiles of the person', () => {
      expect(
        listLinks('property', 'sameAs').map((link) =>
          getAttribute(link, 'href'),
        ),
      ).toEqual([
        'https://github.com/ArmorDarks',
        'https://www.linkedin.com/in/lavrin/',
        'https://twitter.com/ArmorDarks',
        'https://www.facebook.com/serj.lavrinenko',
      ])
    })

    it('has the expected content', () => {
      expect(listByTag('h1').map((heading) => getText(heading).trim())).toEqual(
        headings,
      )
      expect(listByTag('main').map((main) => getText(main).trim())).toEqual([
        mainText,
      ])
      expect(listByTag('a').map((link) => getAttribute(link, 'href'))).toEqual(
        links,
      )
      expect(
        listByTag('main')
          .flatMap(listElements)
          .filter(({ tagName }) => tagName === 'img')
          .map((image) => [
            maskHash(getAttribute(image, 'src') ?? ''),
            getAttribute(image, 'alt'),
          ]),
      ).toEqual(images)
    })

    it('refers only to existing files of the site', () => {
      const files = listFiles()
      const missing = elements
        .flatMap((element) => [
          getAttribute(element, 'src'),
          getAttribute(element, 'href'),
        ])
        .filter((reference) => reference !== undefined)
        .map((reference) => new URL(reference, url))
        .filter(({ origin }) => origin === new URL(url).origin)
        .map(({ pathname }) =>
          decodeURIComponent(pathname)
            .slice(1)
            .replace(/(^|\/)$/, '$1index.html'),
        )
        .filter((path) => !files.includes(path))

      expect(missing).toEqual([])
    })

    it('has the expected scripts, without React', () => {
      const codes = listByTag('script').map((script) => {
        const src = getAttribute(script, 'src')

        return src?.startsWith('/')
          ? readBuilt(src.slice(1))
          : (src ?? getText(script))
      })

      expect(
        codes.map((code) => scripts.filter((part) => code.includes(part))),
      ).toEqual(scripts.map((part) => [part]))
      expect(
        codes.filter((code) =>
          /react\.(?:transitional\.)?element|react\.dev\/errors/i.test(code),
        ),
      ).toEqual([])
      expect(
        elements.filter(({ tagName }) => tagName.startsWith('astro-')),
      ).toEqual([])
    })

    it('does not preload images', () => {
      expect(listLinks('rel', 'preload')).toEqual([])
    })

    it('does not contain the plain email address', () => {
      expect(readBuilt(file)).not.toContain('hello@lavrins.com')
    })
  },
)

it.each(FILES.filter((path) => path.endsWith('.html')))(
  '%s loads no third-party scripts',
  (path) => {
    const scripts = listElements(
      parse(readBuilt(path), { scriptingEnabled: false }),
    ).filter(({ tagName }) => tagName === 'script')
    const sources = scripts.map((script) => getAttribute(script, 'src') ?? '/')

    expect(
      sources.filter(
        (src) =>
          new URL(src, 'https://lavrins.com').origin !== 'https://lavrins.com',
      ),
    ).toEqual([])
    // Snippets of analytics services are inline, and add the real script by its URL
    expect(
      scripts
        .map(getText)
        .filter((code) => /['"`](?:https?:)?\/\/\w/.test(code)),
    ).toEqual([])
  },
)

it('has a sitemap with only the main page, modified at the build time', () => {
  const sitemap = readBuilt('sitemap.xml')
  const lastModified = /<lastmod>(.*?)<\/lastmod>/.exec(sitemap)?.[1] ?? ''

  // The whole file, so that nothing else can get into it
  expect(sitemap.replace(lastModified, '[date]')).toBe(
    '<?xml version="1.0" encoding="UTF-8"?>' +
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9 http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">' +
      '<url><loc>https://lavrins.com/</loc><lastmod>[date]</lastmod><changefreq>weekly</changefreq><priority>0.5</priority></url>' +
      '</urlset>',
  )
  expect(new Date(lastModified).toISOString()).toBe(lastModified)
  expect(
    Math.abs(statSync(`${DIST}sitemap.xml`).mtimeMs - Date.parse(lastModified)),
  ).toBeLessThan(60_000)
})
