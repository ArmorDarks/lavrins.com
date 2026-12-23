import { sendEvent } from './utils'

/**
 * @todo Remove this file and all `js-metrica-*` classes with the last of Google Analytics and Yandex Metrika,
 *       see `Analytics.astro`
 */
const CLICK_EVENTS = [
  { selector: '.js-metrica-open-source', category: 'Works', action: 'CLICK_OPEN_SOURCE' },
  { selector: '.js-metrica-gh-btn', category: 'Social', action: 'CLICK_GH_BTN' },
  { selector: '.js-metrica-tw-btn', category: 'Social', action: 'CLICK_TW_BTN' },
  { selector: '.js-metrica-in-btn', category: 'Social', action: 'CLICK_IN_BTN' },
  { selector: '.js-metrica-email', category: 'Contact', action: 'CLICK_EMAIL' },
] as const

export const trackClicks = () => {
  document.addEventListener('click', ({ target }) => {
    if (!(target instanceof Element)) return

    for (const { selector, category, action } of CLICK_EVENTS) {
      if (target.closest(selector)) sendEvent(category, action)
    }
  })
}
