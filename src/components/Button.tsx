import type { ComponentProps } from 'react'
import { joinClassNames } from '../utils/classNames'

export const Button = ({ className, children, ...props }: ComponentProps<'a'>) => (
  <a className={joinClassNames('Btn Btn+ Btn--wide', className)} {...props}>
    {children}
  </a>
)
