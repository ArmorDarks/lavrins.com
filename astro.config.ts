import { hash } from 'node:crypto'
import { basename, relative } from 'node:path'
import react from '@astrojs/react'
import type { AstroIntegration } from 'astro'
import { defineConfig } from 'astro/config'
import svgr from 'vite-plugin-svgr'

import { SITE } from './src/data/site.ts'

/** Oldest supported browsers. Applies to syntax of both CSS and JavaScript, but nothing adds missing browser APIs */
const BROWSERS = ['chrome80', 'edge80', 'firefox78', 'safari14']

/**
 * React without its browser part. All components render at build time, but the integration would still put the 220 KB
 * React runtime into the build. `client:*` directives can't work without it, and a test checks that none are used.
 */
const createBuildTimeReact = (): AstroIntegration => {
  const integration = react()

  return {
    ...integration,
    hooks: {
      ...integration.hooks,
      'astro:config:setup': (options) =>
        integration.hooks['astro:config:setup']?.({
          ...options,
          addRenderer: ({ clientEntrypoint: _, ...renderer }) =>
            options.addRenderer(renderer),
        }),
    },
  }
}

export default defineConfig({
  site: SITE.homepage,
  build: { inlineStylesheets: 'never' },
  integrations: [createBuildTimeReact()],
  vite: {
    plugins: [svgr()],
    css: {
      modules: {
        /**
         * `Button-root-1a2b3`. By default, a name has a hash of the whole stylesheet, so any change of styles changes
         * it, and `scripts/parity/html.ts` can't tell it from another class. The path keeps components with the same
         * name apart.
         */
        generateScopedName: (name, file) => {
          const component = basename(file, '.module.scss')
          const path = relative(import.meta.dirname, file)

          return `${component}-${name}-${hash('sha256', path).slice(0, 5)}`
        },
      },
    },
    build: {
      target: BROWSERS,
      // One small stylesheet for all pages instead of several requests for each
      cssCodeSplit: false,
      // Without iOS, the minifier drops `-webkit-text-size-adjust`, which has no unprefixed version there
      cssTarget: [...BROWSERS, 'ios14'],
    },
  },
})
