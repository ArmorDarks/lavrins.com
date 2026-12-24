import { clsx } from 'clsx'

import { ICONS } from '../data/icons'

interface IconProps {
  name: keyof typeof ICONS
  className?: string
}

export const Icon = ({ name, className }: IconProps) => {
  const { width, height, path } = ICONS[name]

  return (
    <i className={clsx('o-svg-icon', className)}>
      {/* An empty canvas scales by its aspect ratio, so it gives the icon its width for the height of 1em */}
      <canvas className="o-svg-icon__canvas" width={width} height={height} />
      <svg
        className="o-svg-icon__svg"
        viewBox={`0 0 ${width} ${height}`}
        fill="currentColor"
      >
        <path d={path} />
      </svg>
    </i>
  )
}
