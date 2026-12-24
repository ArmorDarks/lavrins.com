export const EMAIL_SALT = 'ThateShould+nt.BetHere'

const EMAIL_LINK = 'a[href^="mailto:"]'

const restoreEmail = (link: HTMLAnchorElement) => {
  link.href = link.href.split(EMAIL_SALT).join('')
}

const restoreUsedEmail = ({ target }: Event) => {
  const link =
    target instanceof Element
      ? target.closest<HTMLAnchorElement>(EMAIL_LINK)
      : null

  if (link) restoreEmail(link)
}

const restoreAllEmails = () =>
  document.querySelectorAll<HTMLAnchorElement>(EMAIL_LINK).forEach(restoreEmail)

/**
 * Remove salt from email links right before they are used
 *
 * `pointerover` covers mouse, pen and touch, and lets people see and copy the right address. `focusin` covers
 * keyboard. `click` covers assistive technologies, which can activate a link without pointing at it or focusing it.
 * `beforeprint` covers links in a printed page or a PDF, which nobody has to touch before printing.
 *
 * Listeners stay as long as the document. Several stories on one page call this too, so listeners have to be the same
 * functions every time: browsers ignore a repeated listener, but not a new function which does the same.
 */
export const restoreEmails = () => {
  for (const type of ['pointerover', 'focusin', 'click'])
    document.addEventListener(type, restoreUsedEmail)

  window.addEventListener('beforeprint', restoreAllEmails)
}
