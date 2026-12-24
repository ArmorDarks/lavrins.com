// Usage: node scripts/parity/html.ts <baseDir> <headDir>
// Compares parsed HTML as ordered trees and prints the difference. Any mismatch fails.
// Ignores only what parsing makes meaningless or what changes in every build: order of attributes, amount of whitespace,
// formatting of inline styles, and hashes in URLs of assets and in class names of CSS modules.
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import {
  defaultTreeAdapter,
  type DefaultTreeAdapterTypes,
  parse,
  type Token,
} from 'parse5'

const [base, head] = process.argv.slice(2)

if (!base || !head)
  throw new Error('Usage: node scripts/parity/html.ts <baseDir> <headDir>')

const PAGES = ['index.html', '404.html', 'cdn-vampires/index.html']

const normalizeAttribute = ({ name, value }: Token.Attribute) => {
  if (name === 'style')
    return value
      .trim()
      .replace(/\s*([:;,])\s*/g, '$1')
      .replace(/;$/, '')

  // `_title_1x2y3_10` ends with a hash of the whole stylesheet and a line, so any change of styles changes it
  if (name === 'class')
    return value.replace(/(?<!\S)(_[a-zA-Z0-9]+)_[\w-]{5}_\d+(?!\S)/g, '$1')

  if (name !== 'href' && name !== 'src') return value

  return value
    .replace(
      /^\/assets\/styles\/style\.min\.[0-9a-f]{16}\.css$|^\/_astro\/\w+\.[\w-]{8}\.css$/,
      '[stylesheet]',
    )
    .replace(/^(\/[^?]+)\?[0-9a-f]{16}$/, '$1')
}

/** A line per node, indented by its depth, so that moving a node into another one is a difference too */
const print = (node: DefaultTreeAdapterTypes.Node, depth = 0): string[] => {
  const indent = '  '.repeat(depth)

  if (defaultTreeAdapter.isTextNode(node)) {
    const text = node.value.replace(/[ \n\t]+/g, ' ').trim()

    return text ? [indent + text] : []
  }

  if (defaultTreeAdapter.isCommentNode(node))
    return [`${indent}<!--${node.data.replace(/\s+/g, ' ')}-->`]

  if (defaultTreeAdapter.isDocumentTypeNode(node))
    return [`<!doctype ${node.name}>`]

  const attributes = ('attrs' in node ? node.attrs : [])
    .map((attribute) => ` ${attribute.name}="${normalizeAttribute(attribute)}"`)
    .sort()

  return [
    `${indent}<${node.nodeName}${attributes.join('')}>`,
    ...node.childNodes.flatMap((child) => print(child, depth + 1)),
  ]
}

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'parity-'))

for (const [name, dir] of Object.entries({ base, head })) {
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
