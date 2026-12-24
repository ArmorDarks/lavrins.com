import '../src/styles/global.scss'
import '../src/styles/style.scss'

import addonA11y from '@storybook/addon-a11y'
import addonDocs from '@storybook/addon-docs'
import { definePreview } from '@storybook/react-vite'

import { SITE } from '../src/data/site'

export default definePreview({
  addons: [addonDocs(), addonA11y()],
  tags: ['autodocs'],
  parameters: {
    // Docs pages are white, while components are made for the dark background of the site
    backgrounds: {
      options: { site: { name: 'Site', value: SITE.themeColor } },
    },
  },
  initialGlobals: { backgrounds: { value: 'site' } },
})
