import type { ComponentProps } from 'react'
import { clsx } from 'clsx'

import styles from './Button.module.scss'

interface ButtonProps extends ComponentProps<'a'> {
  /** `headline` has thin text, which grows to the size of a heading from the tablet width */
  variant?: 'default' | 'largeText' | 'headline'
}

export const Button = ({
  variant = 'default',
  className,
  children,
  ...props
}: ButtonProps) => (
  <a
    className={clsx(
      styles.root,
      variant === 'largeText' && styles.largeText,
      variant === 'headline' && styles.headline,
      className,
    )}
    {...props}
  >
    {children}
  </a>
)
