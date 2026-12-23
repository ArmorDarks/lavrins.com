// Goes first, to report errors of everything that follows
import './analytics/onerror'

import { trackClicks } from './analytics/listeners'
import { restoreEmails } from './email'
import { jumpToHash } from './jump'

trackClicks()
restoreEmails()
jumpToHash()
