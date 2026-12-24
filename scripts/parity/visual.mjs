// Usage: node scripts/parity/visual.mjs <baseDir> <headDir> [outDir]
// Pixel-compares two static builds. If both contain Storybook's index.json, compares stories instead of pages.
// Local files which fail to load and images which fail to decode count as differences, even when both builds have them.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import pixelmatch from 'pixelmatch'
import { chromium } from 'playwright'
import { PNG } from 'pngjs'

const [base, head, out = '.parity'] = process.argv.slice(2)
const WIDTHS = [360, 719, 720, 959, 960, 1440] // both sides of the 720px and 960px breakpoints
const PAGES = ['/', '/404.html', '/cdn-vampires/']
const MIME = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
}

const serve = (dir) =>
  new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let file = path.join(dir, decodeURIComponent(req.url.split('?')[0]))

      if (file.endsWith('/')) file += 'index.html'

      fs.readFile(file, (error, data) => {
        res.writeHead(error ? 404 : 200, {
          'content-type':
            MIME[path.extname(file)] ?? 'application/octet-stream',
        })
        res.end(data)
      })
    })

    server.listen(0, () =>
      resolve({ server, origin: `http://localhost:${server.address().port}` }),
    )
  })

const storiesOf = (dir) => {
  const file = path.join(dir, 'index.json')

  if (!fs.existsSync(file)) return null

  return Object.values(JSON.parse(fs.readFileSync(file, 'utf8')).entries)
    .filter((e) => e.type === 'story')
    .map((e) => e.id)
}
const baseStories = storiesOf(base)
const headStories = storiesOf(head)
const targets =
  baseStories && headStories
    ? baseStories.map((id) => ({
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
const problems = new Set()

fs.mkdirSync(out, { recursive: true })
const shoot = async (dir) => {
  const { server, origin } = await serve(dir)
  const context = await browser.newContext({ reducedMotion: 'reduce' })

  // Analytics and web fonts are blocked, so results don't depend on the network
  await context.route(
    (url) => url.hostname !== 'localhost',
    (route) => route.abort(),
  )
  const shots = new Map()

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

        return results.filter(Boolean)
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
  const x = PNG.sync.read(buffer)
  const y = PNG.sync.read(b.get(name))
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
  fs.writeFileSync(path.join(out, `${name}.head.png`), b.get(name))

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
