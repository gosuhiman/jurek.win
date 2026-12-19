import { mkdirSync, writeFileSync, cpSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const slug = process.argv[2]
if (process.argv.length !== 3 || !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug)
    || /^(con|prn|aux|nul|com\d|lpt\d|art|fonts)$/.test(slug)) {
  console.error('Użyj np. npm run new-game -- kosmiczny-kot')
  process.exit(1)
}

const dir = join('games', slug)
try {
  mkdirSync(dir)
} catch (error) {
  if (error.code !== 'EEXIST') throw error
  console.error('Ten folder już istnieje: ' + dir)
  process.exit(1)
}

cpSync('scripts/starter', dir, { recursive: true })
const manifest = {
  name: slug,
  private: true,
  type: 'module',
  scripts: { dev: 'vite --host 127.0.0.1', build: 'vite build --base=./' },
  dependencies: { three: '0.187.0' },
  devDependencies: { vite: '8.4.4' }
}
writeFileSync(join(dir, 'package.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log('cd ' + dir)
console.log('codex')
execFileSync(process.execPath, [process.env.npm_execpath, 'install', '--ignore-scripts'], {
  cwd: dir, stdio: 'inherit'
})
console.log('Uruchom grę w jej folderze poleceniem npm run dev.')
