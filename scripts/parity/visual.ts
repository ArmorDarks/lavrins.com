// Usage: node scripts/parity/visual.ts <baseDir> <headDir> [outDir]
// Pixel-compares two static builds. If both contain Storybook's index.json, compares stories instead of pages.
// Local files which fail to load and images which fail to decode count as differences, even when both builds have them.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import pixelmatch from 'pixelmatch'
import { chromium } from 'playwright'
import { PNG } from 'pngjs'
import type { StoryIndex } from 'storybook/internal/types'

interface StaticServer {
  server: http.Server
  origin: string
}

const [base, head, out = '.parity'] = process.argv.slice(2)

if (!base || !head)
  throw new Error(
    'Usage: node scripts/parity/visual.ts <baseDir> <headDir> [outDir]',
  )

const WIDTHS = [360, 719, 720, 959, 960, 1440] // both sides of the 720px and 960px breakpoints
const PAGES = ['/', '/404.html', '/cdn-vampires/']
const MIME: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
}

const serve = (dir: string) =>
  new Promise<StaticServer>((resolve) => {
    const server = http.createServer((req, res) => {
      const [url = ''] = (req.url ?? '').split('?')
      let file = path.join(dir, decodeURIComponent(url))

      if (file.endsWith('/')) file += 'index.html'

      fs.readFile(file, (error, data) => {
        res.writeHead(error ? 404 : 200, {
          'content-type':
            MIME[path.extname(file)] ?? 'application/octet-stream',
        })
        res.end(data)
      })
    })

    server.listen(0, () => {
      const address = server.address()

      if (!address || typeof address === 'string')
        throw new Error('Server has no port')

      resolve({ server, origin: `http://localhost:${address.port}` })
    })
  })

const storiesOf = (dir: string) => {
  const file = path.join(dir, 'index.json')

  if (!fs.existsSync(file)) return null

  const index: StoryIndex = JSON.parse(fs.readFileSync(file, 'utf8'))

  return Object.values(index.entries)
    .filter((e) => e.type === 'story')
    .map((e) => e.id)
}
const baseStories = storiesOf(base)
const headStories = storiesOf(head)

if (!baseStories !== !headStories)
  throw new Error(`Only one build is a Storybook: ${baseStories ? base : head}`)

const targets =
  baseStories && headStories
    ? baseStories
        .filter((id) => headStories.includes(id))
        .map((id) => ({
          name: id,
          url: `/iframe.html?id=${id}&viewMode=story`,
          story: true,
        }))
    : PAGES.map((url) => ({
        name: url.replace(/\W+/g, '_'),
        url,
        story: false,
      }))
const missing =
  baseStories && headStories
    ? baseStories.filter((id) => !headStories.includes(id))
    : []

const browser = await chromium.launch()
const problems = new Set<string>()

fs.mkdirSync(out, { recursive: true })
const shoot = async (dir: string) => {
  const { server, origin } = await serve(dir)
  const context = await browser.newContext({ reducedMotion: 'reduce' })

  // Web fonts are blocked, so results don't depend on the network
  await context.route(
    (url) => url.hostname !== 'localhost',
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
        if (new URL(request.url()).hostname === 'localhost')
          problems.add(
            `${dir}${target.url}: failed ${new URL(request.url()).pathname}`,
          )
      })
      await page.setViewportSize({ width, height: 900 })
      await page.clock.install({ time: 0 }) // freezes the canvas animation of /cdn-vampires/
      await page.goto(origin + target.url, { waitUntil: 'load' })

      if (target.story) {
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
            new URL(image.currentSrc || image.src).hostname === 'localhost',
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
const [a, b] = await Promise.all([shoot(base), shoot(head)])

await browser.close()

let failures = missing.length + problems.size

problems.forEach((problem) => console.log(`PROBLEM ${problem}`))
missing.forEach((id) => console.log(`MISSING story ${id}`))
for (const [name, buffer] of a) {
  const headBuffer = b.get(name)

  if (!headBuffer) throw new Error(`No screenshot: ${name}`)

  const x = PNG.sync.read(buffer)
  const y = PNG.sync.read(headBuffer)
  const isSameSize = x.width === y.width && x.height === y.height
  const diff = new PNG({ width: x.width, height: x.height })
  const pixels = isSameSize
    ? pixelmatch(x.data, y.data, diff.data, x.width, x.height, {
        threshold: 0,
        includeAA: true,
      })
    : -1

  if (pixels === 0) continue

  failures++
  fs.writeFileSync(path.join(out, `${name}.base.png`), buffer)
  fs.writeFileSync(path.join(out, `${name}.head.png`), headBuffer)

  if (isSameSize)
    fs.writeFileSync(path.join(out, `${name}.diff.png`), PNG.sync.write(diff))

  console.log(
    `DIFF ${name}: ${isSameSize ? `${pixels}px` : `${x.width}x${x.height} -> ${y.width}x${y.height}`}`,
  )
}
console.log(
  `${a.size} screenshots compared, ${failures} differences and problems`,
)
process.exitCode = failures ? 1 : 0
