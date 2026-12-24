import fs from 'node:fs'
import path from 'node:path'

/** HTML files of a build, like `about/index.html` */
export const listPages = (dir: string) => {
  const pages = fs
    .readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.html'))
    .map((file) => file.split(path.sep).join('/'))
    .toSorted()

  if (!pages.includes('index.html'))
    throw new Error(`Build has no main page: ${dir}`)

  return pages
}

/** Path in the URL of a page, like `/about/` for `about/index.html` */
export const getPagePath = (file: string) =>
  `/${file.replace(/(^|\/)index\.html$/, '$1')}`
