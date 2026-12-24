// Usage: node scripts/parity/html.ts <baseDir> <headDir>
// Compares parsed HTML as ordered trees and prints the difference. Any mismatch fails, and so does a missing page.
// Pages which only the second build has are listed, but don't count as differences.
// Ignores only what parsing makes meaningless or what changes in every build: order of attributes, amount of whitespace,
// formatting of inline styles, and the hash in the URL of the stylesheet.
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

import { listPages } from './pages.ts'

const [base, head] = process.argv.slice(2)

if (!base || !head)
  throw new Error('Usage: node scripts/parity/html.ts <baseDir> <headDir>')

const basePages = listPages(base)
const headPages = listPages(head)
const pages = basePages.filter((page) => headPages.includes(page))
const missingPages = basePages.filter((page) => !headPages.includes(page))
const addedPages = headPages.filter((page) => !basePages.includes(page))

if (pages.length === 0) throw new Error('Builds have no pages in common')

const normalizeAttribute = ({ name, value }: Token.Attribute) => {
  if (name === 'style')
    return value
      .trim()
      .replace(/\s*([:;,])\s*/g, '$1')
      .replace(/;$/, '')

  if (name !== 'href' && name !== 'src') return value

  return value.replace(/^(\/_astro\/\w+)\.[\w-]{8}\.css$/, '$1.[hash].css')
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
  for (const page of pages) {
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

missingPages.forEach((page) => console.log(`MISSING page ${page}`))
addedPages.forEach((page) => console.log(`ADDED page ${page}`))

if (status === 0)
  console.log(`HTML of ${pages.length} pages in both builds is equivalent`)

process.exitCode = missingPages.length > 0 ? 1 : (status ?? 1)
