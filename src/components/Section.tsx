import type { ReactNode } from 'react'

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
  className = '',
  contentClassName = '',
  children,
}: SectionProps) => (
  <Tag className={`Wrapper ${className}`} style={{ minHeight }}>
    <div className={`Wrapper__content ${contentClassName}`}>{children}</div>
  </Tag>
)
