import preview from '../../../../.storybook/preview'
import { Hero } from './Hero'

const meta = preview.meta({
  component: Hero,
  parameters: { layout: 'fullscreen' },
})

export const Default = meta.story()
