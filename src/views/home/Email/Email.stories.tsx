import preview from '../../../../.storybook/preview'
import { Email } from './Email'
import { restoreEmails } from './Email.script'

// The page does the same. Without it, the link in the story would open a wrong address
restoreEmails()

const meta = preview.meta({
  component: Email,
  args: { user: 'hello', domain: 'example.com' },
})

export const Default = meta.story()

export const Large = meta.story({ args: { isLarge: true } })
