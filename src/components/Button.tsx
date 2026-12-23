import type { ComponentProps } from 'react'

export const Button = ({ className = '', children, ...props }: ComponentProps<'a'>) => (
  <a className={`Btn Btn+ Btn--wide ${className}`} {...props}>
    {children}
  </a>
)
