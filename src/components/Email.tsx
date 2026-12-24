import { EMAIL_SALT } from './Email.script'

interface EmailProps {
  user: string
  domain: string
  isLarge?: boolean
}

/** Keeps the plain address out of the static HTML. `Email.script.ts` restores the link before it's used */
export const Email = ({ user, domain, isLarge = false }: EmailProps) => (
  <a
    className={
      isLarge
        ? 'h-text--underline0 h-text--em+ h-extra-h@tablet h-extra-h+@tablet-ls h-text--tracked25@tablet'
        : undefined
    }
    href={`mailto:${user}${EMAIL_SALT}@${EMAIL_SALT}${domain}`}
  >
    {user}
    <span className="h-none">|This+Shouldn't.BetHere|</span>
    <span className={isLarge ? 'h-color--primary' : undefined}>
      @<span className="h-none">|SameForThisPart|</span>
      {domain}
    </span>
  </a>
)
