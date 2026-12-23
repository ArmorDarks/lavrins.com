// Usage: node scripts/parity/html.mjs <baseDir> <headDir>
// Compares parsed HTML: ignores attribute and class order, comments, whitespace, and hashes in asset names.
import fs from 'node:fs'
import path from 'node:path'
import { parse } from 'parse5'

const [base, head] = process.argv.slice(2)
const PAGES = ['index.html', '404.html', 'cdn-vampires/index.html']
const value = ({ name, value }) => {
  if (name === 'class') return value.trim().split(/\s+/).sort().join(' ')
  return value
    .replace(/^\/(assets\/styles|_astro)\/.*\.css$/, 'CSS')
    .replace(/^\/(assets\/scripts|_astro)\/.*\.js$/, 'JS')
    .replace(/\?[0-9a-f]{16}$/, '')
    .replace(/\s*([:;])\s*/g, '$1')
}
const flatten = (node, lines = []) => {
  if (node.nodeName === '#text') {
    const text = node.value.replace(/[ \n\t]+/g, ' ').trim()
    if (text) lines.push(text)
  } else if (node.nodeName !== '#comment') {
    if (node.attrs) lines.push(`<${node.nodeName}${node.attrs.map((a) => ` ${a.name}="${value(a)}"`).sort().join('')}>`)
    node.childNodes?.forEach((child) => flatten(child, lines))
  }
  return lines
}
let failures = 0
for (const page of PAGES) {
  const [a, b] = [base, head].map((dir) => flatten(parse(fs.readFileSync(path.join(dir, page), 'utf8'))))
  const count = (list) => list.reduce((map, line) => map.set(line, (map.get(line) ?? 0) + 1), new Map())
  const [x, y] = [count(a), count(b)]
  for (const line of new Set([...a, ...b])) {
    const delta = (y.get(line) ?? 0) - (x.get(line) ?? 0)
    if (delta) { failures++; console.log(`${page} ${delta > 0 ? '+' : '-'}${Math.abs(delta)} ${line.slice(0, 240)}`) }
  }
  if (a.join('\n') !== b.join('\n')) console.log(`${page}: content or order differs`)
}
console.log(failures ? `${failures} differences` : 'HTML is equivalent')
process.exitCode = failures ? 1 : 0
