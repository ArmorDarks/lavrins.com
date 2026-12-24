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

/** `null` for a file which doesn't exist */
const resolveFile = (file: string) => {
  try {
    // Follows symbolic links, because they can lead outside of the build too
    const realFile = fs.realpathSync(file)

    return fs.statSync(realFile).isFile() ? realFile : null
  } catch {
    return null
  }
}

/** Serves a build to browsers on this computer only, and nothing outside of its folder */
export const serve = async (dir: string) => {
  const root = fs.realpathSync(dir)

  const server = http.createServer((request, response) => {
    const refuse = (status: number) => {
      response.writeHead(status).end()
    }
    const pathname = parsePathname(request)

    if (pathname === null) return refuse(400)

    const file = resolveFile(
      path.join(root, pathname, pathname.endsWith('/') ? 'index.html' : ''),
    )

    if (!file) return refuse(404)

    if (!file.startsWith(root + path.sep)) return refuse(403)

    response.writeHead(200, {
      'content-type': MIME[path.extname(file)] ?? 'application/octet-stream',
    })
    response.end(fs.readFileSync(file))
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
