import type { ReactNode } from 'react'
import { joinClassNames } from '../utils/classNames'

interface SectionProps {
  as?: 'section' | 'header' | 'footer' | 'div'
  minHeight?: string
  className?: string
  contentClassName?: string
  children: ReactNode
}

export const Section = ({
  as: Tag = 'section',
  minHeight,
  className,
  contentClassName,
  children,
}: SectionProps) => (
  <Tag className={joinClassNames('Wrapper', className)} style={{ minHeight }}>
    <div className={joinClassNames('Wrapper__content', contentClassName)}>{children}</div>
  </Tag>
)
