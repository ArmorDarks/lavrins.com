import { defineMain } from '@storybook/react-vite/node'
import svgr from 'vite-plugin-svgr'

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    {
      directory: '../src/components',
      files: '**/*.stories.tsx',
      titlePrefix: 'Components',
    },
    {
      directory: '../src/views',
      files: '**/*.stories.tsx',
      titlePrefix: 'Views',
    },
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  staticDirs: ['../public'],
  typescript: {
    // The package named `typescript` is TypeScript 6
    docgenSpecifier: '@typescript/native',
  },
  // Same as in `astro.config.ts`, which Storybook doesn't read
  viteFinal: ({ plugins = [], ...config }) => ({
    ...config,
    plugins: [...plugins, svgr()],
  }),
})
