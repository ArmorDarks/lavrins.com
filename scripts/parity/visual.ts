// Usage: node scripts/parity/visual.ts <baseDir> <headDir> [outDir]
// Pixel-compares two static builds. If both contain Storybook's index.json, compares stories instead of pages.
// Pages and stories which only the second build has are listed, but don't count as differences.
// Local files which fail to load and images which fail to decode count as differences, even when both builds have them.
import fs from 'node:fs'
import path from 'node:path'
import pixelmatch from 'pixelmatch'
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import { z } from 'zod'

import { getPagePath, listPages } from './pages.ts'
import { serve } from './serve.ts'

const [baseDir, headDir, outDir = '.parity'] = process.argv.slice(2)

if (!baseDir || !headDir)
  throw new Error(
    'Usage: node scripts/parity/visual.ts <baseDir> <headDir> [outDir]',
  )

const WIDTHS = [360, 719, 720, 959, 960, 1440] // both sides of the 720px and 960px breakpoints

/** The part of Storybook's `index.json` which matters here */
const STORYBOOK_INDEX = z.object({
  entries: z
    .record(
      z.string(),
      z.object({
        type: z.enum(['story', 'docs']),
        // Becomes a part of URLs and file names
        id: z.string().regex(/^[\w-]+$/),
      }),
    )
    // Keys are unique, so this also rejects repeated ids, which would hide other stories
    .refine(
      (entries) => Object.entries(entries).every(([key, { id }]) => key === id),
      'Key differs from the id of its entry',
    ),
})

/** `null` for a build which isn't a Storybook */
const listStoryIds = (dir: string) => {
  const file = path.join(dir, 'index.json')

  if (!fs.existsSync(file)) return null

  const { entries } = STORYBOOK_INDEX.parse(
    JSON.parse(fs.readFileSync(file, 'utf8')),
  )
  const ids = Object.values(entries)
    .filter(({ type }) => type === 'story')
    .map(({ id }) => id)

  if (ids.length === 0) throw new Error(`Storybook has no stories: ${dir}`)

  return ids
}
const baseStories = listStoryIds(baseDir)
const headStories = listStoryIds(headDir)

if (!baseStories !== !headStories)
  throw new Error(
    `Only one build is a Storybook: ${baseStories ? baseDir : headDir}`,
  )

const kind = baseStories ? 'story' : 'page'
/** Ids of stories, or paths of pages */
const baseIds = baseStories ?? listPages(baseDir).map(getPagePath)
const headIds = headStories ?? listPages(headDir).map(getPagePath)
const missingIds = baseIds.filter((id) => !headIds.includes(id))
const addedIds = headIds.filter((id) => !baseIds.includes(id))
const targets = baseIds
  .filter((id) => headIds.includes(id))
  .map((id) => ({
    // Becomes a part of file names. Other replacements of slashes could give two pages the same name
    name: encodeURIComponent(id),
    url: kind === 'story' ? `/iframe.html?id=${id}&viewMode=story` : id,
  }))

if (targets.length === 0) throw new Error(`Builds have no ${kind} in common`)

const browser = await chromium.launch()
const problems = new Set<string>()

fs.mkdirSync(outDir, { recursive: true })
const shoot = async (dir: string) => {
  const { server, origin } = await serve(dir)
  const context = await browser.newContext({ reducedMotion: 'reduce' })

  // Web fonts are blocked, so results don't depend on the network
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  )
  const shots = new Map<string, Buffer>()

  for (const target of targets) {
    for (const width of WIDTHS) {
      const page = await context.newPage()

      page.on('response', (response) => {
        if (response.status() >= 400)
          problems.add(
            `${dir}${target.url}: ${response.status()} ${new URL(response.url()).pathname}`,
          )
      })
      page.on('requestfailed', (request) => {
        if (new URL(request.url()).origin === origin)
          problems.add(
            `${dir}${target.url}: failed ${new URL(request.url()).pathname}`,
          )
      })
      await page.setViewportSize({ width, height: 900 })
      await page.clock.install({ time: 0 }) // freezes the canvas animation of /cdn-vampires/
      await page.goto(origin + target.url, { waitUntil: 'load' })

      if (kind === 'story') {
        await page.clock.runFor(2000)
        await page.waitForSelector('#storybook-root > *', { state: 'attached' })
      }

      await page.addStyleTag({
        content:
          '*,*::before,*::after{transition:none!important;animation:none!important}',
      })
      const broken = await page.evaluate(async () => {
        const local = [...document.images].filter(
          (image) =>
            new URL(image.currentSrc || image.src).origin === location.origin,
        )
        const results = await Promise.all(
          local.map((image) =>
            image.decode().then(
              () => null,
              () => new URL(image.src).pathname,
            ),
          ),
        )

        return results.filter((src) => src !== null)
      })

      broken.forEach((src) =>
        problems.add(`${dir}${target.url}: broken image ${src}`),
      )
      shots.set(
        `${target.name}-${width}`,
        await page.screenshot({
          fullPage: target.url !== '/cdn-vampires/',
          animations: 'disabled',
        }),
      )
      await page.close()
    }
  }
  server.close()
  return shots
}
const [baseShots, headShots] = await Promise.all([
  shoot(baseDir),
  shoot(headDir),
])

await browser.close()

for (const shots of [baseShots, headShots])
  if (shots.size !== targets.length * WIDTHS.length)
    throw new Error(
      `Expected ${targets.length * WIDTHS.length} screenshots, got ${shots.size}`,
    )

let failures = missingIds.length + problems.size

problems.forEach((problem) => console.log(`PROBLEM ${problem}`))
missingIds.forEach((id) => console.log(`MISSING ${kind} ${id}`))
addedIds.forEach((id) => console.log(`ADDED ${kind} ${id}`))

for (const [name, baseShot] of baseShots) {
  const headShot = headShots.get(name)

  if (!headShot) throw new Error(`No screenshot: ${name}`)

  const baseImage = PNG.sync.read(baseShot)
  const headImage = PNG.sync.read(headShot)
  const { width, height } = baseImage
  const isSameSize = width === headImage.width && height === headImage.height
  const diff = new PNG({ width, height })
  const pixels = isSameSize
    ? pixelmatch(baseImage.data, headImage.data, diff.data, width, height, {
        threshold: 0,
        includeAA: true,
      })
    : -1

  if (pixels === 0) continue

  failures++
  fs.writeFileSync(path.join(outDir, `${name}.base.png`), baseShot)
  fs.writeFileSync(path.join(outDir, `${name}.head.png`), headShot)

  if (isSameSize)
    fs.writeFileSync(
      path.join(outDir, `${name}.diff.png`),
      PNG.sync.write(diff),
    )

  console.log(
    `DIFF ${name}: ${isSameSize ? `${pixels}px` : `${width}x${height} -> ${headImage.width}x${headImage.height}`}`,
  )
}
console.log(
  `${baseShots.size} screenshots compared, ${failures} differences and problems`,
)
process.exitCode = failures ? 1 : 0
