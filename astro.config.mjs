import { rm } from 'node:fs/promises'
import { defineConfig } from 'astro/config'
import { SITE } from './src/data/site.ts'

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
  integrations: [removeSubmoduleGitFile],
})
