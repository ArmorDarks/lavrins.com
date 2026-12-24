import { clsx } from 'clsx'

import { ICONS } from './Icon.data'
import styles from './Icon.module.scss'

interface IconProps {
  name: keyof typeof ICONS
  /** For an icon before text */
  hasSpaceAfter?: boolean
}

export const Icon = ({ name, hasSpaceAfter = false }: IconProps) => {
  const { width, height, path } = ICONS[name]

  return (
    <svg
      className={clsx(styles.root, hasSpaceAfter && styles.hasSpaceAfter)}
      viewBox={`0 0 ${width} ${height}`}
      fill="currentColor"
    >
      <path d={path} />
    </svg>
  )
}
