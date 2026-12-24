import react from '@astrojs/react'
import type { AstroIntegration } from 'astro'
import { defineConfig } from 'astro/config'
import { build, type Plugin } from 'vite'
import { SITE } from './src/data/site.ts'

/** Oldest supported browsers. Applies to syntax of both CSS and JavaScript, but nothing adds missing browser APIs */
const BROWSERS = ['chrome80', 'edge80', 'firefox78', 'safari14']

/**
 * Bundles a script imported with `?inline-script` into a string of code for `<script is:inline>`
 *
 * Astro turns its own scripts into modules, which run only after the whole page is parsed.
 */
const inlineScripts = (): Plugin => ({
  name: 'inline-scripts',
  enforce: 'pre',
  async load(id) {
    const [input, query] = id.split('?')
    if (query !== 'inline-script' || !input) return null

    const result = await build({
      configFile: false,
      publicDir: false,
      logLevel: 'warn',
      build: {
        write: false,
        target: BROWSERS,
        modulePreload: false,
        rolldownOptions: { input, output: { format: 'iife' } },
      },
    })
    const [chunk, ...rest] = 'output' in result ? result.output : []
    // Only this code gets into the page, so any other file, like an imported image, would be lost
    if (chunk?.type !== 'chunk' || !chunk.code.trim() || rest.length) {
      throw new Error(`Not a single non-empty script: ${input}`)
    }

    chunk.moduleIds.forEach((moduleId) => this.addWatchFile(moduleId))

    return `export default ${JSON.stringify(chunk.code.trim())}`
  },
})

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
  vite: {
    build: {
      target: BROWSERS,
      // Without iOS, the minifier drops `-webkit-text-size-adjust`, which has no unprefixed version there
      cssTarget: [...BROWSERS, 'ios14'],
    },
    plugins: [inlineScripts()],
  },
})
