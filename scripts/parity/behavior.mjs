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
const HOVER = 'email link on hover'
const FOCUS = 'email link on focus'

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

/** Runs before the scripts of the page. Records calls, so the real script of Google Analytics isn't needed */
const stubAnalytics = (shouldThrow) => {
  window.calls = []
  window.ga = (...args) => {
    if (shouldThrow && args[0] === 'create') throw new Error('Early error')
    // Stack traces always differ, so only the first line of a description is kept
    window.calls.push(['ga', ...args.map((arg) => (arg?.exDescription ? { ...arg, exDescription: arg.exDescription.split('\n')[0] } : arg))])
  }
  window.scrollPositions = new Set()
  window.addEventListener('scroll', () => window.scrollPositions.add(Math.round(window.scrollY)))
  // Registered on `window`, so that it runs after listeners of the page
  window.addEventListener('click', (event) => {
    window.calls.push(['href', event.target.closest('a')?.href])
    event.preventDefault() // stay on the page
  })
}

/** Replaces the script of Yandex Metrika. The snippet of the page creates the counter, so a wrong ID gets recorded */
const stubYandex = () => {
  window.Ya = {
    Metrika: class {
      constructor(options) {
        this.id = options.id
        window.calls.push(['ya', 'create', options])
      }
      reachGoal(goal, params) {
        window.calls.push(['ya', this.id, goal, params?.fatal])
      }
    },
  }
  window.yandex_metrika_callbacks.forEach((callback) => callback())
}

const browser = await chromium.launch()

const observe = async (dir) => {
  const { server, origin } = await serve(dir)
  const open = async (url, { shouldThrow = false, waitUntil = 'load', ...options } = {}) => {
    const context = await browser.newContext({ reducedMotion: 'reduce', ...options })
    context.setDefaultTimeout(5000)
    await context.route(({ hostname }) => hostname !== 'localhost', (route) => route.abort())
    await context.route('https://mc.yandex.ru/metrika/watch.js', (route) =>
      route.fulfill({ contentType: 'text/javascript', body: `(${stubYandex})()` }),
    )
    await context.addInitScript(stubAnalytics, shouldThrow)
    const page = await context.newPage()
    await page.goto(origin + url, { waitUntil })
    return page
  }
  // `undefined` arguments at the end don't matter to analytics
  const getCalls = (page) => page.evaluate(() => window.calls.splice(0).map((call) => call.filter((arg) => arg !== undefined)))

  const getEmailLink = (page) => page.getAttribute(link('email'), 'href')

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
    [HOVER]: async () => {
      const page = await open('/')
      await page.hover(link('email'))
      return getEmailLink(page)
    },
    [FOCUS]: async () => {
      const page = await open('/')
      await page.focus(link('email'))
      return getEmailLink(page)
    },
    'keyboard on email': async () => {
      const page = await open('/')
      await page.focus(link('email'))
      await page.keyboard.press('Enter')
      return getCalls(page)
    },
    'click on email in a stalled page': async () => {
      const page = await open('/?stall', { waitUntil: 'commit' })
      await page.waitForFunction(() => window.calls.length >= 3) // both snippets, which are the last to arrive, did run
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
      // The browser also jumps there by itself, but at once. Only the script goes through positions in between
      const isAtTarget = () =>
        window.scrollPositions.size > 5 && Math.round(document.querySelector('#main').getBoundingClientRect().top) === 0
      return page.waitForFunction(isAtTarget).then(() => 'animated', (error) => `not animated: ${error.name}`)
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
// Comparing isn't enough here: when the base doesn't restore the address on focus, a broken head would match it
const isFocusBroken = b[FOCUS] !== b[HOVER]
if (isFocusBroken) console.log(`PROBLEM ${FOCUS} is not the same as on hover: ${b[FOCUS]}`)
console.log(`${Object.keys(a).length} scenarios compared, ${different.length} different`)
process.exitCode = different.length || isFocusBroken ? 1 : 0
