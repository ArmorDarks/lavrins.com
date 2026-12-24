/** Join class names, skipping the ones which aren't set */
export const joinClassNames = (...classNames: (string | false | undefined)[]) => classNames.filter(Boolean).join(' ')
