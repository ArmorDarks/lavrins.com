import type { ReactNode } from 'react'
import { clsx } from 'clsx'

import styles from './Section.module.scss'

interface SectionProps {
  as?: 'section' | 'header' | 'footer' | 'div'
  minHeight?: string
  hasLargePaddingTop?: boolean
  hasLargePaddingBottom?: boolean
  /** Takes the whole available width, even when the content is narrower */
  isContentStretched?: boolean
  className?: string | undefined
  contentClassName?: string | undefined
  children: ReactNode
}

export const Section = ({
  as: Tag = 'section',
  minHeight,
  hasLargePaddingTop = false,
  hasLargePaddingBottom = false,
  isContentStretched = false,
  className,
  contentClassName,
  children,
}: SectionProps) => (
  <Tag
    className={clsx(
      styles.root,
      hasLargePaddingTop && styles.hasLargePaddingTop,
      hasLargePaddingBottom && styles.hasLargePaddingBottom,
      className,
    )}
    style={{ minHeight }}
  >
    <div
      className={clsx(
        styles.content,
        isContentStretched && styles.isContentStretched,
        contentClassName,
      )}
    >
      {children}
    </div>
  </Tag>
)
