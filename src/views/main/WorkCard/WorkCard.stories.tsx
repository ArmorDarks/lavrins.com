import preview from '../../../../.storybook/preview'
import { WORKS } from '../Works/Works.data'
import { WorkCard } from './WorkCard'

const meta = preview.meta({ component: WorkCard })

export const Default = meta.story({ args: WORKS[0] })
