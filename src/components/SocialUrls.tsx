import { Fragment } from 'react'
import { SOCIAL } from '../data/site'
import { Icon } from './Icon'

const ITEMS = [
  { label: 'LinkedIn', icon: 'linkedin', url: SOCIAL.linkedin.url, analyticsClassName: 'js-metrica-in-btn' },
  { label: 'Twitter', icon: 'twitter', url: SOCIAL.twitter.url, analyticsClassName: 'js-metrica-tw-btn' },
  { label: 'Github', icon: 'github', url: SOCIAL.github.url, analyticsClassName: 'js-metrica-gh-btn' },
] as const

export const SocialUrls = () => (
  <ul className="g-list0 h-childs-displace- h-text--em+--">
    {ITEMS.map(({ label, icon, url, analyticsClassName }) => (
      <Fragment key={icon}>
        <li className="Icon--left h-inline-block">
          <a
            className={`js-metrica-social-btn ${analyticsClassName} h-opacity--30 h-opacity--100:h`}
            href={url}
            aria-label={label}
            target="_blank"
            rel="noopener"
          >
            <span aria-hidden="true">
              <Icon name={icon} />
            </span>
          </a>
        </li>
        {/* JSX drops line breaks, but the space between inline blocks is a part of the design */}
        {' '}
      </Fragment>
    ))}
  </ul>
)
