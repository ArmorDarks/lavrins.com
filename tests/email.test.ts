import { readFileSync } from 'node:fs'
import { type Browser, chromium, type Locator } from 'playwright'
import { beforeAll, describe, expect, it } from 'vitest'

import { DIST } from './dist.ts'
import { getPagePath, listPages } from '../scripts/parity/pages.ts'
import { serve } from '../scripts/parity/serve.ts'

/** Every email link of every page, by its position among email links of the page */
const links = listPages(DIST).flatMap((file) =>
  [...readFileSync(DIST + file, 'utf8').matchAll(/ href="mailto:/g)].map(
    (_, index) => ({ path: getPagePath(file), index }),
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
let site: Awaited<ReturnType<typeof serve>>

beforeAll(async () => {
  browser = await chromium.launch()
  site = await serve(DIST)

  // Runs only when both have started
  return async () => {
    site.server.close()
    await browser.close()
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
        (url) => url.origin !== site.origin,
        (route) => route.abort(),
      )
      // Stay on the page instead of opening an email client. On `window`, so that it runs after listeners of the page
      await context.addInitScript(() =>
        window.addEventListener('click', (event) => event.preventDefault()),
      )
      const page = await context.newPage()

      await page.goto(site.origin + path)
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
