import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'

const MIME: Record<string, string> = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
}

/** `null` for a malformed request, like one with broken percent-encoding */
const parsePathname = ({ method, url = '' }: http.IncomingMessage) => {
  if (method !== 'GET' || !url.startsWith('/')) return null

  try {
    const pathname = decodeURIComponent(url.replace(/\?.*/, ''))

    return pathname.includes('\0') ? null : pathname
  } catch {
    return null
  }
}

/** Serves a build to browsers on this computer only, and nothing outside of its folder */
export const serve = async (dir: string) => {
  const root = fs.realpathSync(dir)
  const isInside = (file: string) => file.startsWith(root + path.sep)

  /** `null` for everything that can't be served, so that answers don't tell what exists outside */
  const readFile = (file: string) => {
    try {
      // Symbolic links can lead outside too
      const realFile = fs.realpathSync(file)

      return isInside(realFile) ? fs.readFileSync(realFile) : null
    } catch {
      return null
    }
  }

  const server = http.createServer((request, response) => {
    const refuse = (status: number) => {
      response.writeHead(status).end()
    }
    const pathname = parsePathname(request)

    if (pathname === null) return refuse(400)

    const file = path.join(
      root,
      pathname,
      pathname.endsWith('/') ? 'index.html' : '',
    )

    if (!isInside(file)) return refuse(403)

    const body = readFile(file)

    if (!body) return refuse(404)

    response.writeHead(200, {
      'content-type': MIME[path.extname(file)] ?? 'application/octet-stream',
    })
    response.end(body)
  })

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    // Without the host, the server is reachable from the network
    server.listen(0, '127.0.0.1', resolve)
  })

  const address = server.address()

  if (!address || typeof address === 'string')
    throw new Error('Server has no port')

  return { server, origin: `http://127.0.0.1:${address.port}` }
}
