export const EMAIL_SALT = 'ThateShould+nt.BetHere'

const EMAIL_LINK = 'a[href^="mailto:"]'

/**
 * Remove salt from email links right before they are used
 *
 * `pointerover` covers mouse, pen and touch, and lets people see and copy the right address. `focusin` covers
 * keyboard. `click` covers assistive technologies, which can activate a link without pointing at it or focusing it.
 * `beforeprint` covers links in a printed page or a PDF, which nobody has to touch before printing.
 */
export const restoreEmails = () => {
  const restoreEmail = (link: HTMLAnchorElement) => {
    link.href = link.href.split(EMAIL_SALT).join('')
  }

  for (const type of ['pointerover', 'focusin', 'click'])
    document.addEventListener(type, ({ target }) => {
      const link =
        target instanceof Element
          ? target.closest<HTMLAnchorElement>(EMAIL_LINK)
          : null

      if (link) restoreEmail(link)
    })

  window.addEventListener('beforeprint', () =>
    document
      .querySelectorAll<HTMLAnchorElement>(EMAIL_LINK)
      .forEach(restoreEmail),
  )
}
