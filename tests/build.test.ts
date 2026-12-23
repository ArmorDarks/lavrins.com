import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SOCIAL } from '../src/data/site'
import { WORKS } from '../src/data/works'

const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

const readBuilt = (path: string) => readFileSync(DIST + path, 'utf8')

describe('build output', () => {
  it.each([
    ...WORKS.map(({ image }) => image),
    SOCIAL.facebook.image,
    SOCIAL.twitter.image,
  ])('contains %s', (image) => {
    expect(existsSync(DIST + image)).toBe(true)
  })

  it('keeps the standalone /cdn-vampires/ page byte-identical', () => {
    const hash = createHash('sha256').update(readBuilt('cdn-vampires/index.html')).digest('hex')

    expect(hash).toBe('aae62dadd3bccfa7b5306226ead2d9624da44b9e8e7c3b388a624317ebbf9b1d')
  })

  it('has no Git files of the image submodule', () => {
    const gitFiles = readdirSync(DIST, { recursive: true, encoding: 'utf8' })
      .filter((path) => path.split('/').includes('.git'))

    expect(gitFiles).toEqual([])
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
