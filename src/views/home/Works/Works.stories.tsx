import preview from '../../../../.storybook/preview'
import { Works } from './Works'

const meta = preview.meta({
  component: Works,
  parameters: { layout: 'fullscreen' },
})

export const Default = meta.story()
