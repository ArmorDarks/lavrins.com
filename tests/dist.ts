import { existsSync, globSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** The finished build. Tests don't make it themselves, so that CI deploys exactly what it tested */
export const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

if (!existsSync(`${DIST}index.html`))
  throw new Error('There is no build in dist/. Run `npm run build` first')

/** Every page of the build: its file, like `about/index.html`, and its path in the URL, like `/about/` */
export const builtPages = globSync('**/*.html', { cwd: DIST }).map((file) => ({
  file,
  path: `/${file.replace(/(^|\/)index\.html$/, '$1')}`,
}))
