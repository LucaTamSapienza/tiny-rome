import { createServer } from 'node:http'
import { cpSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { extname } from 'node:path'
import { networkInterfaces } from 'node:os'
import { previewHost } from './preview.js'

const files = new Map([
  ['index.html', 'index.html'],
  ['CREDITS.md', 'CREDITS.md'],
  ['robots.txt', 'robots.txt'],
  ['vendor/LICENSE', 'node_modules/three/LICENSE'],
  ['vendor/RoundedBoxGeometry.js', 'node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'],
  ...['core', 'module'].map((name) => [
    'vendor/three.' + name + '.js',
    'node_modules/three/build/three.' + name + '.js',
  ]),
])
for (const name of readdirSync('src'))
  if (/^[\w-]+\.(js|css|svg|jpg)$/.test(name)) files.set('src/' + name, 'src/' + name)
// Link previews need absolute addresses. The site's own lives in package.json.
const { homepage } = JSON.parse(readFileSync('package.json', 'utf8'))
const page = () => readFileSync('index.html', 'utf8').replaceAll('%SITE%', homepage)
if (process.argv.includes('--build')) {
  for (const [url, path] of files) cpSync(path, 'dist/' + url)
  writeFileSync('dist/index.html', page())
} else {
  const phone = process.argv.includes('--phone')
  const host = phone ? previewHost(networkInterfaces()) : '127.0.0.1'
  if (!host) {
    console.error('Join a private Wi-Fi network on this computer and your phone, then try again.')
    process.exit(1)
  }
  const port = Number(process.env.PORT || (phone ? 5180 : 5179))
  const url = 'http://' + host + ':' + port + '/'
  const types = {
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.html': 'text/html',
    '.svg': 'image/svg+xml',
    '.jpg': 'image/jpeg',
  }
  createServer((req, res) => {
    const key = req.url.split('?')[0].slice(1) || 'index.html'
    const path = files.get(key)
    try {
      if (!path) throw new Error()
      const bytes = path === 'index.html' ? page() : readFileSync(path)
      res.writeHead(200, {
        'Content-Type': (types[extname(path)] || 'text/plain') + '; charset=utf-8',
        'Cache-Control': 'no-store',
      })
      res.end(bytes)
    } catch {
      res.writeHead(404).end()
    }
  }).listen(port, host, () => {
    if (phone) console.log('Open this address on the same network. Press Ctrl+C to stop sharing.')
    console.log(url)
    if (process.argv.includes('--open') && process.platform === 'darwin')
      execFile('open', ['-a', 'Safari', url])
  })
}
