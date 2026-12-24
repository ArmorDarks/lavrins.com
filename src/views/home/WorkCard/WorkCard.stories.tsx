import preview from '../../../../.storybook/preview'
import { WORKS } from '../Works/Works.data'
import { WorkCard } from './WorkCard'

const meta = preview.meta({ component: WorkCard })

export const Default = meta.story({
  // Not `args: WORKS[0]`, because then "Show code" in the docs has no properties
  args: { title: WORKS[0].title, image: WORKS[0].image },
})
