export const SITE = {
  name: 'Sergii Lavrin',
  description: 'Personal website of Sergii Lavrin, a Product Designer & Software Developer',
  homepage: 'https://lavrins.com',
  themeColor: '#141616',
  googleAnalyticsId: 'UA-38994317-7',
  yandexMetrikaId: '46733736',
} as const

export const SOCIAL = {
  github: {
    url: 'https://github.com/ArmorDarks',
  },
  linkedin: {
    url: 'https://www.linkedin.com/in/lavrin/',
  },
  twitter: {
    url: 'https://twitter.com/ArmorDarks',
    handle: '@ArmorDarks',
    image: '/assets/images/social/twitter.png',
  },
  facebook: {
    url: 'https://www.facebook.com/serj.lavrinenko',
    image: '/assets/images/social/facebook.png',
  },
} as const

export const CONTACTS = {
  /** Kept in two parts, so that the plain address never ends up in the static HTML */
  email: { user: 'hello', domain: 'lavrins.com' },
} as const
