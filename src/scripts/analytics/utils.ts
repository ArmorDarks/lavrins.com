import { SITE } from '../../data/site'

const YANDEX_COUNTER = `yaCounter${SITE.yandexMetrikaId}` as const

declare global {
  interface Window {
    /** Missing when the snippet didn't run, so calls have to be wrapped in `try` */
    ga: (command: 'send', hitType: 'event' | 'exception', ...fields: unknown[]) => void
    /** Missing until its script loads or when it's blocked, so calls have to be wrapped in `try` */
    [YANDEX_COUNTER]: { reachGoal: (goal: string, params: Record<string, unknown>) => void }
  }
}

export const sendException = (
  error: unknown,
  source?: string,
  lineno?: number,
  colno?: number,
  isFatal = false,
) => {
  const { message, stack } = error instanceof Error ? error : { message: String(error), stack: undefined }
  const at = `${source}:${lineno}:${colno}`

  console.error(error)

  // @todo Remove together with Google Analytics, see `Analytics.astro`
  try {
    window.ga('send', 'exception', {
      exDescription: `${message}\nStack: ${stack}\n    @ ${at}`,
      exFatal: isFatal,
    })
  } catch (gaError) {
    console.error(gaError)
  }

  // @todo Remove together with Yandex Metrika, see `Analytics.astro`
  try {
    window[YANDEX_COUNTER].reachGoal('EXCEPTION', { message, stack, at, fatal: isFatal })
  } catch (yandexError) {
    console.error(yandexError)
  }
}

/** Send an event to Google Analytics and reach a goal, named as the action, in Yandex Metrika */
export const sendEvent = (category: string, action: string) => {
  // @todo Remove together with Google Analytics, see `Analytics.astro`
  try {
    window.ga('send', 'event', category, action)
  } catch (error) {
    sendException(error)
  }

  // @todo Remove together with Yandex Metrika, see `Analytics.astro`
  try {
    window[YANDEX_COUNTER].reachGoal(action, {})
  } catch (error) {
    sendException(error)
  }
}
