import type { ComponentProps, ReactNode } from 'react'
import { clsx } from 'clsx'

import styles from './Section.module.scss'

interface SectionProps extends Pick<
  ComponentProps<'section'>,
  'aria-label' | 'className'
> {
  as?: 'section' | 'header' | 'footer' | 'div'
  minHeight?: string
  hasLargePaddingTop?: boolean
  hasLargePaddingBottom?: boolean
  /** Takes the whole available width, even when the content is narrower */
  isContentStretched?: boolean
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
  'aria-label': ariaLabel,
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
    aria-label={ariaLabel}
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
