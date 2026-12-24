// Usage: node scripts/parity/html.mjs <baseDir> <headDir>
// Compares parsed HTML as ordered trees and prints the difference. Any mismatch fails.
// Ignores only what parsing makes meaningless or what changes in every build: order of attributes, amount of whitespace,
// formatting of inline styles, and hashes in URLs of assets.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { parse } from 'parse5'

const [base, head] = process.argv.slice(2)
const PAGES = ['index.html', '404.html', 'cdn-vampires/index.html']

const normalizeAttribute = ({ name, value }) => {
  if (name === 'style')
    return value
      .trim()
      .replace(/\s*([:;,])\s*/g, '$1')
      .replace(/;$/, '')

  if (name !== 'href' && name !== 'src') return value

  return value
    .replace(
      /^\/assets\/styles\/style\.min\.[0-9a-f]{16}\.css$|^\/_astro\/Base\.[\w-]{8}\.css$/,
      '[stylesheet]',
    )
    .replace(/^(\/[^?]+)\?[0-9a-f]{16}$/, '$1')
}

/** A line per node, indented by its depth, so that moving a node into another one is a difference too */
const print = (node, depth = 0) => {
  const indent = '  '.repeat(depth)

  if (node.nodeName === '#text') {
    const text = node.value.replace(/[ \n\t]+/g, ' ').trim()

    return text ? [indent + text] : []
  }

  if (node.nodeName === '#comment')
    return [`${indent}<!--${node.data.replace(/\s+/g, ' ')}-->`]

  if (node.nodeName === '#documentType') return [`<!doctype ${node.name}>`]

  const attributes = (node.attrs ?? [])
    .map((attribute) => ` ${attribute.name}="${normalizeAttribute(attribute)}"`)
    .sort()

  return [
    `${indent}<${node.nodeName}${attributes.join('')}>`,
    ...node.childNodes.flatMap((child) => print(child, depth + 1)),
  ]
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'parity-'))

for (const [name, dir] of [
  ['base', base],
  ['head', head],
]) {
  for (const page of PAGES) {
    const file = path.join(temp, name, page)

    fs.mkdirSync(path.dirname(file), { recursive: true })
    // Without scripting, `<noscript>` is parsed as elements instead of text
    const lines = print(
      parse(fs.readFileSync(path.join(dir, page), 'utf8'), {
        scriptingEnabled: false,
      }),
    )

    fs.writeFileSync(file, `${lines.join('\n')}\n`)
  }
}
const { status } = spawnSync(
  'git',
  ['diff', '--no-index', '--unified=0', 'base', 'head'],
  { cwd: temp, stdio: 'inherit' },
)

fs.rmSync(temp, { recursive: true })

if (status === 0) console.log('HTML is equivalent')

process.exitCode = status ?? 1
