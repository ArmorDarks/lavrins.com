import styles from './Email.module.scss'
import { EMAIL_SALT } from './Email.script'

interface EmailProps {
  user: string
  domain: string
  isLarge?: boolean
}

/** Keeps the plain address out of the static HTML. `Email.script.ts` restores the link before it's used */
export const Email = ({ user, domain, isLarge = false }: EmailProps) => (
  <a
    className={isLarge ? styles.isLarge : undefined}
    href={`mailto:${user}${EMAIL_SALT}@${EMAIL_SALT}${domain}`}
  >
    {user}
    <span className={styles.salt}>|This+Shouldn't.BetHere|</span>
    <span className={isLarge ? styles.accent : undefined}>
      @<span className={styles.salt}>|SameForThisPart|</span>
      {domain}
    </span>
  </a>
)
