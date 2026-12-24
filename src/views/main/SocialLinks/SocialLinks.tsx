import { Fragment } from 'react'

import { SOCIAL } from '../../../data/site'
import { Icon } from '../../../components/Icon/Icon'
import styles from './SocialLinks.module.scss'

const ITEMS = [
  { label: 'LinkedIn', icon: 'linkedin', url: SOCIAL.linkedin.url },
  { label: 'Twitter', icon: 'twitter', url: SOCIAL.twitter.url },
  { label: 'Github', icon: 'github', url: SOCIAL.github.url },
] as const

export const SocialLinks = () => (
  <ul className={styles.root}>
    {ITEMS.map(({ label, icon, url }) => (
      <Fragment key={icon}>
        <li className={styles.item}>
          <a
            className={styles.link}
            href={url}
            aria-label={label}
            target="_blank"
            rel="noopener"
          >
            {/* Without the wrapper, the focus outline in WebKit is 1px shorter */}
            <span>
              <Icon name={icon} />
            </span>
          </a>
        </li>
        {/* JSX drops line breaks, but the space between inline blocks is a part of the design */}{' '}
      </Fragment>
    ))}
  </ul>
)
