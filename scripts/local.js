import { createServer } from 'node:http'
import { cpSync, readFileSync, readdirSync } from 'node:fs'
import { execFile } from 'node:child_process'
import { extname } from 'node:path'

const files = new Map([
  ['index.html', 'index.html'],
  ['CREDITS.md', 'CREDITS.md'],
  ['vendor/LICENSE', 'node_modules/three/LICENSE'],
  ['vendor/RoundedBoxGeometry.js', 'node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js'],
  ...['core', 'module'].map((name) => [
    'vendor/three.' + name + '.js',
    'node_modules/three/build/three.' + name + '.js',
  ]),
])
for (const name of readdirSync('src'))
  if (/^[\w-]+\.(js|css|svg)$/.test(name)) files.set('src/' + name, 'src/' + name)
if (process.argv.includes('--build')) {
  for (const [url, path] of files) cpSync(path, 'dist/' + url)
} else {
  const port = Number(process.env.PORT || 5179),
    url = 'http://127.0.0.1:' + port + '/'
  const types = {
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.html': 'text/html',
    '.svg': 'image/svg+xml',
  }
  createServer((req, res) => {
    const key = req.url.split('?')[0].slice(1) || 'index.html'
    const path = files.get(key) || (/^src\/[\w-]+\.(js|css|svg)$/.test(key) && key)
    try {
      if (!path) throw new Error()
      const bytes = readFileSync(path)
      res.writeHead(200, {
        'Content-Type': (types[extname(path)] || 'text/plain') + '; charset=utf-8',
        'Cache-Control': 'no-store',
      })
      res.end(bytes)
    } catch {
      res.writeHead(404).end()
    }
  }).listen(port, '127.0.0.1', () => {
    console.log(url)
    if (process.argv.includes('--open') && process.platform === 'darwin')
      execFile('open', ['-a', 'Safari', url])
  })
}
