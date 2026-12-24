import { clsx } from 'clsx'

import GithubImage from './images/github.svg?react'
import LinkedinImage from './images/linkedin.svg?react'
import TwitterImage from './images/twitter.svg?react'
import styles from './Icon.module.scss'

const IMAGES = {
  github: GithubImage,
  linkedin: LinkedinImage,
  twitter: TwitterImage,
} as const

interface IconProps {
  name: keyof typeof IMAGES
  /** For an icon before text */
  hasSpaceAfter?: boolean
}

/** Hidden from screen readers, so a link or a button with only an icon needs its own `aria-label` */
export const Icon = ({ name, hasSpaceAfter = false }: IconProps) => {
  const Image = IMAGES[name]

  return (
    <Image
      className={clsx(styles.root, hasSpaceAfter && styles.hasSpaceAfter)}
      aria-hidden="true"
    />
  )
}
