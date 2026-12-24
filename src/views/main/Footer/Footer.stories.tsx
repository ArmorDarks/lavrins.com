import preview from '../../../../.storybook/preview'
import { restoreEmails } from '../Email/Email.script'
import { Footer } from './Footer'

// The page does the same. Without it, the email link in the story would open a wrong address
restoreEmails()

const meta = preview.meta({
  component: Footer,
  parameters: { layout: 'fullscreen' },
})

export const Default = meta.story()
