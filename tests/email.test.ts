import { readFileSync } from 'node:fs'
import { preview } from 'astro'
import { type Browser, chromium, type Locator } from 'playwright'
import { beforeAll, describe, expect, it } from 'vitest'

import { builtPages, DIST } from './dist.ts'

/** Every email link of every page, by its position among email links of the page */
const links = builtPages.flatMap(({ file, path }) =>
  [...readFileSync(DIST + file, 'utf8').matchAll(/ href="mailto:/g)].map(
    (_, index) => ({ path, index }),
  ),
)

/** Every way to use the link. Reads the address before a click too, because people copy it and see it in the status bar */
const ACTIONS: { name: string; act: (link: Locator) => Promise<unknown> }[] = [
  { name: 'hover', act: (link) => link.hover() },
  { name: 'focus', act: (link) => link.focus() },
  { name: 'mouse click', act: (link) => link.click() },
  { name: 'tap', act: (link) => link.tap() },
  { name: 'Enter key', act: (link) => link.press('Enter') },
  {
    name: 'click without pointer and focus',
    act: (link) =>
      link.evaluate((element: HTMLAnchorElement) => element.click()),
  },
  { name: 'print', act: (link) => link.page().pdf() },
]

let browser: Browser
let site: Awaited<ReturnType<typeof preview>>
let origin: string

beforeAll(async () => {
  browser = await chromium.launch()
  // Any free port
  site = await preview({ logLevel: 'error', server: { port: 0 } })
  origin = `http://localhost:${site.port}`

  // Runs only when both have started
  return async () => {
    await browser.close()
    await site.stop()
  }
})

it('has an email link on the main page', () => {
  expect(links).toContainEqual({ path: '/', index: 0 })
})

describe.each(links)('email link $index of $path', ({ path, index }) => {
  it.concurrent.each(ACTIONS)(
    'opens the address which it shows: $name',
    { timeout: 20_000 },
    async ({ act }) => {
      const context = await browser.newContext({ hasTouch: true })

      context.setDefaultTimeout(5000)
      await context.route(
        (url) => url.origin !== origin,
        (route) => route.abort(),
      )
      // Stay on the page instead of opening an email client. On `window`, so that it runs after listeners of the page
      await context.addInitScript(() =>
        window.addEventListener('click', (event) => event.preventDefault()),
      )
      const page = await context.newPage()

      await page.goto(origin + path)
      const link = page.locator('a[href^="mailto:"]').nth(index)

      await act(link)
      // `innerText` skips the hidden text, which is there to confuse spam bots
      const { actual, expected } = await link.evaluate(
        (element: HTMLAnchorElement) => ({
          actual: element.href,
          expected: `mailto:${element.innerText}`,
        }),
      )

      await context.close()
      expect(actual).toBe(expected)
    },
  )
})
