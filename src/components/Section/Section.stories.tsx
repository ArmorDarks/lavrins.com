import preview from '../../../.storybook/preview'
import { Section } from './Section'

const meta = preview.meta({
  component: Section,
  parameters: { layout: 'fullscreen' },
  argTypes: { children: { control: 'text' } },
})

/** The text is long enough to reach the maximum width of the content */
export const Default = meta.story({
  args: {
    children:
      'Content of a section takes as much space as it needs, up to its maximum width, and stays in the center. '.repeat(
        4,
      ),
  },
})

/** The text is short enough to show the minimum width of the content */
export const FullHeight = meta.story({
  args: { minHeight: '100vh', children: 'Content' },
})

export const FullWidthContent = meta.story({
  args: { contentClassName: 'h-1/1', children: 'Content' },
})
