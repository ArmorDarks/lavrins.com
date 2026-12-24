// Usage: node scripts/parity/behavior.mjs <baseDir> <headDir>
// Compares what two static builds send to analytics and where their links lead, with both analytics services stubbed.
// Also covers a response which stalls before the end of the page, and an analytics snippet which throws.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { chromium } from 'playwright'

const [base, head] = process.argv.slice(2)
const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' }
const LINKS = ['open-source', 'in-btn', 'tw-btn', 'gh-btn', 'email']
const link = (name) => `.js-metrica-${name}`

/** With `?stall`, sends everything before `<noscript>` and never finishes the response */
const serve = (dir) =>
  new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const [url, query] = req.url.split('?')
      const file = path.join(dir, decodeURIComponent(url), url.endsWith('/') ? 'index.html' : '')
      fs.readFile(file, (error, data) => {
        res.writeHead(error ? 404 : 200, { 'content-type': MIME[path.extname(file)] ?? 'application/octet-stream' })
        if (query === 'stall') res.write(data.subarray(0, data.indexOf('<noscript>')))
        else res.end(data)
      })
    })
    server.listen(0, () => resolve({ server, origin: `http://localhost:${server.address().port}` }))
  })

/** Runs before the scripts of the page. Records calls, so real analytics scripts aren't needed */
const stubAnalytics = (shouldThrow) => {
  window.calls = []
  window.ga = (...args) => {
    if (shouldThrow && args[0] === 'create') throw new Error('Early error')
    window.calls.push(['ga', ...args.map((arg) => arg?.exDescription?.split('\n')[0] ?? arg)])
  }
  window.yaCounter46733736 = { reachGoal: (goal) => window.calls.push(['ya', goal]) }
  // Registered on `window`, so that it runs after listeners of the page
  window.addEventListener('click', (event) => {
    window.calls.push(['href', event.target.closest('a')?.href])
    event.preventDefault() // stay on the page
  })
}

const browser = await chromium.launch()

const observe = async (dir) => {
  const { server, origin } = await serve(dir)
  const open = async (url, { shouldThrow = false, waitUntil = 'load', ...options } = {}) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', ...options })
    context.setDefaultTimeout(5000)
    await context.route(({ hostname }) => hostname !== 'localhost', (route) => route.abort())
    await context.addInitScript(stubAnalytics, shouldThrow)
    const page = await context.newPage()
    await page.goto(origin + url, { waitUntil })
    return page
  }
  // `undefined` arguments at the end don't matter to analytics
  const getCalls = (page) => page.evaluate(() => window.calls.splice(0).map((call) => call.filter((arg) => arg !== undefined)))

  const scenarios = {
    'page views': async () => [await getCalls(await open('/')), await getCalls(await open('/404.html'))],
    clicks: async () => {
      const page = await open('/')
      for (const name of LINKS) await page.click(link(name))
      return getCalls(page)
    },
    'tap on email': async () => {
      const page = await open('/', { hasTouch: true })
      await page.tap(link('email'))
      return getCalls(page)
    },
    'keyboard on email': async () => {
      const page = await open('/')
      await page.focus(link('email'))
      await page.keyboard.press('Enter')
      return getCalls(page)
    },
    'click on email in a stalled page': async () => {
      const page = await open('/?stall', { waitUntil: 'commit' })
      await page.waitForFunction(() => window.calls.length >= 2) // the snippets, which are the last to arrive, did run
      await page.click(link('email'))
      return getCalls(page)
    },
    'error in an analytics snippet': async () => getCalls(await open('/', { shouldThrow: true })),
    'error in a later script': async () => {
      const page = await open('/')
      await page.evaluate(() => new Promise((resolve) => { setTimeout(resolve, 50); setTimeout(() => { throw new Error('Late error') }) }))
      return getCalls(page)
    },
    'jump to #main': async () => {
      const page = await open('/#main')
      await page.waitForTimeout(1500)
      return page.evaluate(() => Math.round(document.querySelector('#main').getBoundingClientRect().top))
    },
  }
  const results = await Promise.all(Object.entries(scenarios).map(async ([name, run]) => [name, await run()]))
  server.closeAllConnections()
  server.close()
  return Object.fromEntries(results)
}

const [a, b] = await Promise.all([observe(base), observe(head)])
await browser.close()

const different = Object.keys(a).filter((name) => !isDeepStrictEqual(a[name], b[name]))
for (const name of different) console.log(`DIFF ${name}\n  base ${JSON.stringify(a[name])}\n  head ${JSON.stringify(b[name])}`)
console.log(`${Object.keys(a).length} scenarios compared, ${different.length} different`)
process.exitCode = different.length ? 1 : 0
