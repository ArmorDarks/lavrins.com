import preview from '../../../../.storybook/preview'
import { NotFound } from './NotFound'

const meta = preview.meta({
  component: NotFound,
  parameters: { layout: 'fullscreen' },
  decorators: [
    // Same as in `layouts/Base.astro`. `Main` removes the margin after the last paragraph
    (Story) => (
      <main className="Main">
        <Story />
      </main>
    ),
  ],
})

export const Default = meta.story()
