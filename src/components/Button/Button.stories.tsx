import preview from '../../../.storybook/preview'
import { SOCIAL } from '../../data/site'
import { Icon } from '../Icon/Icon'
import { Button } from './Button'

const meta = preview.meta({
  component: Button,
  argTypes: { children: { control: 'text' } },
})

export const Default = meta.story({
  args: {
    href: SOCIAL.github.url,
    target: '_blank',
    rel: 'noopener',
    children: 'Open Source activity',
  },
})

/** On narrow screens the text takes two lines */
export const LargeText = meta.story({
  args: {
    variant: 'largeText',
    href: '/',
    children: 'Maybe go to the main?',
  },
  decorators: [
    (Story) => (
      <div style={{ textAlign: 'center' }}>
        <Story />
      </div>
    ),
  ],
})

/** The text grows from the tablet width */
export const WithIcon = meta.story({
  args: {
    variant: 'headline',
    href: SOCIAL.github.url,
    target: '_blank',
    rel: 'noopener',
    children: (
      <>
        <Icon name="github" hasSpaceAfter /> Open Source activity
      </>
    ),
  },
  argTypes: { children: { control: false } },
})
