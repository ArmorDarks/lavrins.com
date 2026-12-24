// Usage: node scripts/parity/behavior.ts <dir>
// Checks that the email link of a static build opens the address which it shows, however people use the link.
// Looks at one build instead of comparing two, because the old site opens a wrong address by keyboard.
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { chromium, type Locator } from 'playwright'

const [dir] = process.argv.slice(2)

if (!dir) throw new Error('Usage: node scripts/parity/behavior.ts <dir>')

const MIME: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
}

const server = http.createServer((req, res) => {
  const [url = ''] = (req.url ?? '').split('?')
  const file = path.join(
    dir,
    decodeURIComponent(url),
    url.endsWith('/') ? 'index.html' : '',
  )

  fs.readFile(file, (error, data) => {
    res.writeHead(error ? 404 : 200, {
      'content-type': MIME[path.extname(file)] ?? 'application/octet-stream',
    })
    res.end(data)
  })
})

await new Promise<void>((resolve) => server.listen(0, resolve))

const address = server.address()

if (!address || typeof address === 'string')
  throw new Error('Server has no port')

/** Every way to use the link. Reads the address before a click too, because people copy it and see it in the status bar */
const ACTIONS: Record<string, (link: Locator) => Promise<unknown>> = {
  hover: (link) => link.hover(),
  focus: (link) => link.focus(),
  'mouse click': (link) => link.click(),
  tap: (link) => link.tap(),
  'Enter key': (link) => link.press('Enter'),
  'click without pointer and focus': (link) =>
    link.evaluate((element: HTMLAnchorElement) => element.click()),
  print: (link) => link.page().pdf(),
}

const browser = await chromium.launch()

const check = async ([name, act]: [
  string,
  (link: Locator) => Promise<unknown>,
]) => {
  const context = await browser.newContext({ hasTouch: true })

  context.setDefaultTimeout(5000)
  await context.route(
    ({ hostname }) => hostname !== 'localhost',
    (route) => route.abort(),
  )
  // Stay on the page instead of opening an email client. On `window`, so that it runs after listeners of the page
  await context.addInitScript(() =>
    window.addEventListener('click', (event) => event.preventDefault()),
  )
  const page = await context.newPage()

  await page.goto(`http://localhost:${address.port}/`)
  const link = page.locator('a[href^="mailto:"]')

  await act(link)
  // `innerText` skips the hidden text, which is there to confuse spam bots
  const { actual, expected } = await link.evaluate(
    (element: HTMLAnchorElement) => ({
      actual: element.href,
      expected: `mailto:${element.innerText}`,
    }),
  )
  const isRight = actual === expected

  console.log(
    `${isRight ? 'ok  ' : 'FAIL'} ${name}${isRight ? '' : `: ${actual} instead of ${expected}`}`,
  )
  return isRight
}

const results = await Promise.all(Object.entries(ACTIONS).map(check))

await browser.close()
server.close()

process.exitCode = results.every(Boolean) ? 0 : 1
