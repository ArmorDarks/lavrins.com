import preview from '../../../../.storybook/preview'
import { NotFound } from './NotFound'

const meta = preview.meta({
  component: NotFound,
  parameters: { layout: 'fullscreen' },
})

export const Default = meta.story()
