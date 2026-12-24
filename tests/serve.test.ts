import fs from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'
import { afterAll, beforeAll, expect, it } from 'vitest'

import { serve } from '../scripts/parity/serve.ts'

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'serve-'))
let site: Awaited<ReturnType<typeof serve>>

beforeAll(async () => {
  fs.mkdirSync(`${temp}/build/about`, { recursive: true })
  fs.writeFileSync(`${temp}/build/about/index.html`, 'About')
  fs.writeFileSync(`${temp}/secret.txt`, 'Secret')
  fs.symlinkSync(`${temp}/secret.txt`, `${temp}/build/symlink-to-secret.txt`)
  site = await serve(`${temp}/build`)

  return () => {
    site.server.close()
  }
})

afterAll(() => {
  fs.rmSync(temp, { recursive: true })
})

const requestStatus = (path: string) =>
  new Promise<number | undefined>((resolve, reject) => {
    // Not `fetch`, because it resolves `..` before sending the request
    http
      .get(site.origin, { path }, (response) => {
        response.resume()
        resolve(response.statusCode)
      })
      .on('error', reject)
  })

it('serves pages', async () => {
  expect(await requestStatus('/about/')).toBe(200)
})

it.each([
  '/missing',
  '/../secret.txt',
  '/%2e%2e%2fsecret.txt',
  '/symlink-to-secret.txt',
  '/%',
])('refuses %s', async (path) => {
  expect(await requestStatus(path)).toBeGreaterThanOrEqual(400)
})

it('is reachable only from this computer', () => {
  expect(site.server.address()).toMatchObject({ address: '127.0.0.1' })
})
