import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('./_site/', import.meta.url))
const types = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css',
  '.woff2': 'font/woff2', '.webp': 'image/webp', '.svg': 'image/svg+xml' }
createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')
    const file = resolve(root, '.' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : ''))
    if (!file.startsWith(resolve(root) + sep)) throw Error()
    const content = await readFile(file)
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' })
    res.end(content)
  } catch {
    res.writeHead(404).end()
  }
}).listen(4173, '127.0.0.1', () => console.log('http://127.0.0.1:4173/'))
