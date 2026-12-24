import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Copies of the repository in `.context/` have tests too
    exclude: [...configDefaults.exclude, '.context/**'],
  },
})
