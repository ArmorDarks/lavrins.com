import preview from '../../../.storybook/preview'
import { SOCIAL } from '../../data/site'
import { Icon } from '../Icon/Icon'
import { Button } from './Button'

const meta = preview.meta({
  component: Button,
  args: {
    href: SOCIAL.github.url,
    target: '_blank',
    rel: 'noopener',
    children: 'Open Source activity',
  },
  argTypes: { children: { control: 'text' } },
})

export const Default = meta.story()

export const LargeText = meta.story({ args: { className: 'h-text--em+--' } })

/** The text grows from the tablet width */
export const WithIcon = meta.story({
  args: {
    className: 'h-text--em+--- h-h2@tablet h-font-weight--lighter',
    children: (
      <>
        <Icon name="github" className="Icon--left" /> Open Source activity
      </>
    ),
  },
  argTypes: { children: { control: false } },
})
