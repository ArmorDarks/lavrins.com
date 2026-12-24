import type { ComponentProps } from 'react'
import { clsx } from 'clsx'

export const Button = ({
  className,
  children,
  ...props
}: ComponentProps<'a'>) => (
  <a className={clsx('Btn Btn+ Btn--wide', className)} {...props}>
    {children}
  </a>
)
