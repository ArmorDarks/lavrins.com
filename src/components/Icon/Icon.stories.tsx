import preview from '../../../.storybook/preview'
import { Icon } from './Icon'

const meta = preview.meta({ component: Icon })

export const Github = meta.story({ args: { name: 'github' } })

export const Linkedin = meta.story({ args: { name: 'linkedin' } })

export const Twitter = meta.story({ args: { name: 'twitter' } })
