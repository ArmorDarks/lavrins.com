import type { ComponentProps } from 'react'
import { cva } from 'class-variance-authority'

import styles from './Button.module.scss'

const getClassName = cva(styles.root, {
  variants: {
    variant: {
      default: null,
      largeText: styles.largeText,
      headline: styles.headline,
    },
  },
})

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
  <a className={getClassName({ variant, className })} {...props}>
    {children}
  </a>
)
