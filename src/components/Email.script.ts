export const EMAIL_SALT = 'ThateShould+nt.BetHere'

/**
 * Remove salt from email links right before they are used
 *
 * `pointerover` covers mouse, pen and touch, and lets people see and copy the right address. `focusin` covers
 * keyboard. `click` covers assistive technologies, which can activate a link without pointing at it or focusing it.
 */
export const restoreEmails = () => {
  const restoreEmail = ({ target }: Event) => {
    const link =
      target instanceof Element
        ? target.closest<HTMLAnchorElement>('a[href^="mailto:"]')
        : null

    if (link) link.href = link.href.split(EMAIL_SALT).join('')
  }

  for (const type of ['pointerover', 'focusin', 'click'])
    document.addEventListener(type, restoreEmail)
}
