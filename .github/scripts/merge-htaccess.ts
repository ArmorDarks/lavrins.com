/**
 * Puts the block of the build's `.htaccess` into the server's one and writes the result into the build. Lines of the
 * server outside of the block belong to the hosting and stay as they are.
 *
 * @note Logs of CI are public, so never print anything from the server's file, not even in errors
 *
 * Usage: node merge-htaccess.ts <copy of the server's .htaccess> <build's .htaccess>
 */
import { existsSync, lstatSync, readFileSync, writeFileSync } from 'node:fs'

const BEGIN = '# BEGIN lavrins.com'
const END = '# END lavrins.com'

const fail: (message: string) => never = (message) => {
  console.log(`::error::${message}. Nothing was changed on the server`)
  process.exit(1)
}

// Latin-1 keeps every byte, whatever encoding the server's file has
const read = (path: string) => readFileSync(path, 'latin1')

/** Position of the block with its markers, or `null` when there are no markers */
const findBlock = (content: string, name: string) => {
  const markers = [
    ...content.matchAll(/^[\t ]*(# (?:BEGIN|END) lavrins\.com)[\t\r ]*$/gm),
  ]
  const [begin, end] = markers

  if (!begin) return null

  if (markers.length !== 2 || begin[1] !== BEGIN || end?.[1] !== END)
    return fail(`Markers in ${name} don't pair up or appear more than once`)

  return { start: begin.index, end: end.index + end[0].length }
}

const [serverPath, buildPath] = process.argv.slice(2)

if (!serverPath || !buildPath) fail('Script needs two paths')

const ours = existsSync(buildPath) ? read(buildPath).trim() : ''

if (!ours) fail('.htaccess of the build is missing or empty')

const ourBlock = findBlock(ours, '.htaccess of the build')

// Rules outside of the block would be added to the server's file again with every deploy
if (ourBlock?.start !== 0 || ourBlock.end !== ours.length)
  fail('.htaccess of the build has something outside of its markers')

const serverFile = lstatSync(serverPath, { throwIfNoEntry: false })

if (!serverFile) {
  console.log('The server has no .htaccess, so it gets the one of the build')
  process.exit()
}

if (!serverFile.isFile())
  fail('.htaccess of the server is a symbolic link or not a file')

const theirs = read(serverPath)
const block = findBlock(theirs, '.htaccess of the server')

if (block) {
  writeFileSync(
    buildPath,
    theirs.slice(0, block.start) + ours + theirs.slice(block.end),
    'latin1',
  )
  console.log('Replaced our block in .htaccess of the server')
} else {
  // At the end, because the last `ErrorDocument` and `Header` win
  const separator = theirs && (theirs.endsWith('\n') ? '\n' : '\n\n')

  writeFileSync(buildPath, `${theirs}${separator}${ours}\n`, 'latin1')
  console.log('Added our block to .htaccess of the server')
}
