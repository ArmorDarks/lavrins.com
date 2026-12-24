import type { ComponentProps } from 'react'
import { clsx } from 'clsx'

import styles from './Button.module.scss'

interface ButtonProps extends ComponentProps<'a'> {
  /** `extraLarge` is the largest one only from the tablet width, and smaller than `large` below it */
  size?: 'normal' | 'large' | 'extraLarge'
}

export const Button = ({
  size = 'normal',
  className,
  children,
  ...props
}: ButtonProps) => (
  <a
    className={clsx(
      styles.root,
      size === 'large' && styles.large,
      size === 'extraLarge' && styles.extraLarge,
      className,
    )}
    {...props}
  >
    {children}
  </a>
)
