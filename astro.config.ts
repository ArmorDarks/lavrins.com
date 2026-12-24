import react from '@astrojs/react'
import type { AstroIntegration } from 'astro'
import { defineConfig } from 'astro/config'
import { SITE } from './src/data/site.ts'

/**
 * React without its browser part. All components render at build time, but the integration would still put the 220 KB
 * React runtime into the build. `client:*` directives can't work without it, and a test checks that none are used.
 */
const buildTimeReact = (): AstroIntegration => {
  const integration = react()

  return {
    ...integration,
    hooks: {
      ...integration.hooks,
      'astro:config:setup': (options) =>
        integration.hooks['astro:config:setup']?.({
          ...options,
          addRenderer: ({ clientEntrypoint: _, ...renderer }) => options.addRenderer(renderer),
        }),
    },
  }
}

export default defineConfig({
  site: SITE.homepage,
  build: { inlineStylesheets: 'never' },
  integrations: [buildTimeReact()],
})
