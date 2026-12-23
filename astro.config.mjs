import { rm } from 'node:fs/promises'
import react from '@astrojs/react'
import { defineConfig } from 'astro/config'
import { SITE } from './src/data/site.ts'

/**
 * React without its browser part. All components render at build time, but the integration would still put the 220 KB
 * React runtime into the build. `client:*` directives can't work without it, and a test checks that none are used.
 */
const buildTimeReact = () => {
  const integration = react()

  return {
    ...integration,
    hooks: {
      ...integration.hooks,
      'astro:config:setup': (options) =>
        integration.hooks['astro:config:setup']({
          ...options,
          addRenderer: ({ name, serverEntrypoint }) => options.addRenderer({ name, serverEntrypoint }),
        }),
    },
  }
}

/** `public/assets` is a git submodule, so Astro copies its `.git` file into the build too */
const removeSubmoduleGitFile = {
  name: 'remove-submodule-git-file',
  hooks: {
    'astro:build:done': ({ dir }) => rm(new URL('assets/.git', dir), { force: true }),
  },
}

export default defineConfig({
  site: SITE.homepage,
  build: { inlineStylesheets: 'never' },
  integrations: [buildTimeReact(), removeSubmoduleGitFile],
})
