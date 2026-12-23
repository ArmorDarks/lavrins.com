import jump from 'jump.js'

/** Scroll smoothly to the element from the hash of the URL, if there is one */
export const jumpToHash = () => {
  const { hash } = window.location
  const target = hash ? document.querySelector(hash) : null

  if (target) jump(target)
}
