import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

/** The finished build. Tests don't make it themselves, so that CI deploys exactly what it tested */
export const DIST = fileURLToPath(new URL('../dist/', import.meta.url))

if (!existsSync(`${DIST}index.html`))
  throw new Error('There is no build in dist/. Run `npm run build` first')
