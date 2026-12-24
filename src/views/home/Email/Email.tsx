import styles from './Email.module.scss'
import { EMAIL_SALT } from './Email.script'

interface EmailProps {
  user: string
  domain: string
}

/** Keeps the plain address out of the static HTML. `Email.script.ts` restores the link before it's used */
export const Email = ({ user, domain }: EmailProps) => (
  <a
    className={styles.root}
    href={`mailto:${user}${EMAIL_SALT}@${EMAIL_SALT}${domain}`}
  >
    {user}
    <span className={styles.salt}>|This+Shouldn't.BetHere|</span>
    <span className={styles.accent}>
      @<span className={styles.salt}>|SameForThisPart|</span>
      {domain}
    </span>
  </a>
)
