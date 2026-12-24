import type { ReactNode } from 'react'
import { clsx } from 'clsx'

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
  <Tag className={clsx('Wrapper', className)} style={{ minHeight }}>
    <div className={clsx('Wrapper__content', contentClassName)}>{children}</div>
  </Tag>
)
