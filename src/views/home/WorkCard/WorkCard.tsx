import type { ComponentProps } from 'react'
import { clsx } from 'clsx'

import styles from './WorkCard.module.scss'

interface WorkCardProps extends Pick<ComponentProps<'article'>, 'className'> {
  title: string
  image: string
}

export const WorkCard = ({ title, image, className }: WorkCardProps) => (
  <article className={clsx(styles.root, className)}>
    {/*
      `<picture>` keeps React from adding `<link rel="preload">` for the image. Such links make browsers request
      all images early, and shift the layout where they become siblings of spaced elements. `loading="lazy"` or
      `fetchPriority="low"` prevent them too, but `<picture>` is the only way that doesn't change how the image loads.
    */}
    <picture>
      <img className={styles.image} src={image} alt={title} />
    </picture>
  </article>
)
