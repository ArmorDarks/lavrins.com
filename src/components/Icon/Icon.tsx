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
    <i className={clsx(styles.root, hasSpaceAfter && styles.hasSpaceAfter)}>
      {/* An empty canvas scales by its aspect ratio, so it gives the icon its width for the height of 1em */}
      <canvas className={styles.canvas} width={width} height={height} />
      <svg
        className={styles.svg}
        viewBox={`0 0 ${width} ${height}`}
        fill="currentColor"
      >
        <path d={path} />
      </svg>
    </i>
  )
}
