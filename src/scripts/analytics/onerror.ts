import { sendException } from './utils'

const originalOnerror = window.onerror

/**
 * Report script errors as fatal exceptions (crashes)
 *
 * @todo Remove this file with the last of Google Analytics and Yandex Metrika, see `Analytics.astro`
 *
 * @note Third-party scripts without CORS only provide "Script Error." as the message
 */
window.onerror = (messageOrEvent, source, lineno, colno, error) => {
  sendException(error ?? messageOrEvent, source, lineno, colno, true)

  return originalOnerror?.call(window, messageOrEvent, source, lineno, colno, error)
}
