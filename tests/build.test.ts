import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DOMParser, onErrorStopParsing } from '@xmldom/xmldom'
import { type DefaultTreeAdapterTypes, parse } from 'parse5'
import { describe, expect, it } from 'vitest'

import { DIST } from './dist.ts'
import { getPagePath, listPages } from '../scripts/parity/pages.ts'
import { SOCIAL } from '../src/data/site.ts'
import { EMAIL_SALT } from '../src/views/home/Email/Email.script.ts'
import { WORKS } from '../src/views/home/Works/Works.data.ts'

const ROOT = fileURLToPath(new URL('../', import.meta.url))
const ARCHIVED_WORKS = `${ROOT}src/views/home/Works/images/archived/`
const ORIGIN = 'https://lavrins.com'
const STANDALONE_PAGE = 'cdn-vampires/index.html'

/** Something outside of the repository may use these URLs, so they have to stay */
const FIXED_FILES = [
  '404.html',
  'android-chrome-192x192.png',
  'android-chrome-512x512.png',
  'apple-touch-icon.png',
  'assets/images/social/facebook.png',
  'assets/images/social/twitter.png',
  'browserconfig.xml',
  STANDALONE_PAGE,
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

type Element = DefaultTreeAdapterTypes.Element

const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((entry) => !entry.isDirectory())
  .map((entry) => relative(DIST, join(entry.parentPath, entry.name)))

const allPages = listPages(DIST).map((file) => ({
  file,
  path: getPagePath(file),
  url: new URL(getPagePath(file), ORIGIN).href,
}))
const pages = allPages.filter(({ file }) => file !== STANDALONE_PAGE)

const readBuilt = (path: string) => readFileSync(DIST + path, 'utf8')

const hash = (content: Uint8Array) =>
  createHash('sha256').update(content).digest('hex')

const listElements = (node: DefaultTreeAdapterTypes.ParentNode): Element[] =>
  node.childNodes.flatMap((child) =>
    'tagName' in child ? [child, ...listElements(child)] : [],
  )

const parsePage = (file: string) =>
  listElements(parse(readBuilt(file), { scriptingEnabled: false }))

const getAttribute = (element: Element, name: string) =>
  element.attrs.find((attribute) => attribute.name === name)?.value

const getText = (node: DefaultTreeAdapterTypes.ParentNode): string =>
  node.childNodes
    .map((child) => {
      if ('value' in child) return child.value

      return 'childNodes' in child ? getText(child) : ''
    })
    .join('')

/** Small images become `data:` URLs */
const readImage = async (url: string, root: string) =>
  url.startsWith('data:')
    ? new Uint8Array(await (await fetch(url)).arrayBuffer())
    : readFileSync(join(root, decodeURIComponent(url)))

const isReact = (code: string) =>
  /react\.(?:transitional\.)?element|react\.dev\/errors/i.test(code)

describe('build output', () => {
  it('keeps files with fixed URLs', () => {
    expect(FIXED_FILES.filter((path) => !files.includes(path))).toEqual([])
  })

  it('has no hidden files, because CI does not deploy them', () => {
    // The only exception, see `AGENTS.md`
    expect(files.filter((path) => /(?:^|\/)\./.test(path))).toEqual([
      '.htaccess',
    ])
  })

  it('keeps the standalone /cdn-vampires/ page byte-identical', () => {
    expect(hash(readFileSync(DIST + STANDALONE_PAGE))).toBe(
      'aae62dadd3bccfa7b5306226ead2d9624da44b9e8e7c3b388a624317ebbf9b1d',
    )
  })

  it('shows every work with its image, in the same order', async () => {
    const images = parsePage('index.html').filter(
      ({ tagName }) => tagName === 'img',
    )
    const shown = await Promise.all(
      images.map(async (image) => {
        const content = await readImage(getAttribute(image, 'src') ?? '', DIST)

        return `${getAttribute(image, 'alt')} ${hash(content)}`
      }),
    )
    // Vitest imports images by their paths in `src/`, only the build has the final URLs
    const expected = await Promise.all(
      WORKS.map(
        async ({ title, image }) =>
          `${title} ${hash(await readImage(image, ROOT))}`,
      ),
    )

    // The page can have other images too
    expect(shown.filter((image) => expected.includes(image))).toEqual(expected)
  })

  it('links to social profiles', () => {
    const { github, linkedin, twitter } = SOCIAL
    const listUrls = (tagName: string) =>
      parsePage('index.html')
        .filter((element) => element.tagName === tagName)
        .flatMap(listElements)
        .map((element) => getAttribute(element, 'href'))

    expect(listUrls('main')).toContain(github.url)
    expect(listUrls('footer')).toEqual(
      expect.arrayContaining([github.url, linkedin.url, twitter.url]),
    )
  })

  it('does not publish archived works', () => {
    const archived = readdirSync(ARCHIVED_WORKS, {
      recursive: true,
      encoding: 'utf8',
    }).filter((path) => /\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(path))
    const published = new Set(
      files.map((path) => hash(readFileSync(DIST + path))),
    )

    expect(archived).not.toEqual([])
    // By content, because a published file could have any name
    expect(
      archived.filter((path) =>
        published.has(hash(readFileSync(ARCHIVED_WORKS + path))),
      ),
    ).toEqual([])
  })

  it('has CSS which old browsers support', () => {
    const css = files
      .filter((path) => path.endsWith('.css'))
      .map(readBuilt)
      .join('')
    const queries = css.match(/@media[^{]+/g) ?? []

    expect(queries.join()).toContain('(min-width:')
    expect(queries.filter((query) => /[<>=]/.test(query))).toEqual([])
    // iOS Safari enlarges text in landscape without it, and supports only the prefixed property
    expect(css).toMatch(/[{;]-webkit-text-size-adjust:100%/)
  })

  it('has scripts without React', () => {
    expect(
      files.filter((path) => path.endsWith('.js') && isReact(readBuilt(path))),
    ).toEqual([])
  })

  it('has a sitemap with every page except the 404 one', () => {
    const sitemap = new DOMParser({
      onError: onErrorStopParsing,
    }).parseFromString(readBuilt('sitemap.xml'), 'text/xml')
    const listValues = (tagName: string) =>
      [...sitemap.getElementsByTagName(tagName)].map(
        ({ textContent }) => textContent ?? '',
      )
    const urls = pages
      .filter(({ file }) => file !== '404.html')
      .map(({ url }) => url)
    const builtAt = statSync(`${DIST}sitemap.xml`).mtimeMs

    expect(listValues('loc').toSorted()).toEqual(urls.toSorted())
    expect(
      listValues('lastmod').map(
        (date) => Math.abs(builtAt - Date.parse(date)) < 60_000,
      ),
    ).toEqual(urls.map(() => true))
  })
})

describe.each(pages)('$path', ({ file, url }) => {
  const elements = parsePage(file)

  const listByTag = (tagName: string) =>
    elements.filter((element) => element.tagName === tagName)

  /** Values of tags like `<meta property="og:url" content="…">` */
  const listMeta = (name: string) =>
    listByTag('meta')
      .filter((meta) =>
        [getAttribute(meta, 'name'), getAttribute(meta, 'property')].includes(
          name,
        ),
      )
      .map((meta) => getAttribute(meta, 'content'))

  const listLinks = (rel: string) =>
    listByTag('link')
      .filter((link) => getAttribute(link, 'rel') === rel)
      .map((link) => getAttribute(link, 'href'))

  it('has URLs in its head which match where its file is', () => {
    expect({
      canonical: listLinks('canonical'),
      alternate: listByTag('link')
        .filter((link) => getAttribute(link, 'rel') === 'alternate')
        .map((link) => [
          getAttribute(link, 'hreflang'),
          getAttribute(link, 'href'),
        ])
        .toSorted(),
      'og:url': listMeta('og:url'),
      'twitter:url': listMeta('twitter:url'),
    }).toEqual({
      canonical: [url],
      alternate: [
        ['en', url],
        ['en-US', url],
      ],
      'og:url': [url],
      'twitter:url': [url],
    })
  })

  it('has a title, the same for social networks', () => {
    const titles = listByTag('title').map(getText)

    expect(titles).toEqual([expect.stringMatching(/\S/)])
    expect({
      'og:title': listMeta('og:title'),
      'twitter:title': listMeta('twitter:title'),
    }).toEqual({ 'og:title': titles, 'twitter:title': titles })
  })

  it('has a description, the same for social networks', () => {
    const descriptions = listMeta('description')

    expect(descriptions).toEqual([expect.stringMatching(/\S/)])
    expect({
      'og:description': listMeta('og:description'),
      'twitter:description': listMeta('twitter:description'),
    }).toEqual({
      'og:description': descriptions,
      'twitter:description': descriptions,
    })
  })

  it('links to profiles of the person', () => {
    expect(
      listByTag('link')
        .filter((link) => getAttribute(link, 'property') === 'sameAs')
        .map((link) => getAttribute(link, 'href'))
        .toSorted(),
    ).toEqual(
      Object.values(SOCIAL)
        .map((social) => social.url)
        .toSorted(),
    )
  })

  it('has one h1', () => {
    expect(listByTag('h1').map(getText)).toEqual([expect.stringMatching(/\S/)])
  })

  it('refers only to existing files of the site', () => {
    const missing = elements
      .flatMap((element) => [
        getAttribute(element, 'src'),
        getAttribute(element, 'href'),
        ...(getAttribute(element, 'srcset')
          ?.split(/,\s+/)
          .map((candidate) => candidate.trim().split(/\s/)[0]) ?? []),
      ])
      .concat(listMeta('og:image'), listMeta('twitter:image'))
      .filter((reference) => reference !== undefined)
      .filter((reference) => {
        const { origin, pathname } = new URL(reference, url)

        return (
          origin === ORIGIN &&
          !files.includes(
            decodeURIComponent(pathname)
              .slice(1)
              .replace(/(^|\/)$/, '$1index.html'),
          )
        )
      })

    expect(missing).toEqual([])
  })

  it('does not bring React to browsers', () => {
    expect(listByTag('script').map(getText).filter(isReact)).toEqual([])
    expect(
      elements
        .map(({ tagName }) => tagName)
        .filter((tagName) => tagName.startsWith('astro-')),
    ).toEqual([])
  })

  it('does not preload images', () => {
    expect(
      listByTag('link')
        .filter((link) => getAttribute(link, 'as') === 'image')
        .map((link) => getAttribute(link, 'href')),
    ).toEqual([])
  })

  it('does not contain a plain email address', () => {
    const addresses =
      readBuilt(file).match(/[\w.%+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi) ?? []

    expect(
      addresses.filter((address) => !address.includes(EMAIL_SALT)),
    ).toEqual([])
  })
})

it.each(allPages)('$path loads no third-party scripts', ({ file }) => {
  const scripts = parsePage(file).filter(({ tagName }) => tagName === 'script')

  expect(
    scripts
      .map((script) => getAttribute(script, 'src') ?? '/')
      .filter((src) => new URL(src, ORIGIN).origin !== ORIGIN),
  ).toEqual([])
  // Snippets of analytics services are inline, and add the real script by its URL
  expect(
    scripts.map(getText).filter((code) => /['"`](?:https?:)?\/\/\w/.test(code)),
  ).toEqual([])
})
