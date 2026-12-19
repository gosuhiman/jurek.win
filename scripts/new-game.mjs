import { readFileSync, mkdirSync, writeFileSync, cpSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { basename, join } from 'node:path'

const slug = process.argv[2]
if (
  process.argv.length !== 3 ||
  !/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(slug) ||
  /^(con|prn|aux|nul|com\d|lpt\d|art|fonts)$/.test(slug)
) {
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

cpSync('scripts/starter', dir, {
  recursive: true,
  filter: (source) => !['node_modules', 'dist'].includes(basename(source)),
})
const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
manifest.name = slug
writeFileSync(join(dir, 'package.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log('cd ' + dir)
console.log('codex')
execFileSync(process.execPath, [process.env.npm_execpath, 'install', '--ignore-scripts'], {
  cwd: dir,
  stdio: 'inherit',
})
console.log('Uruchom grę w jej folderze poleceniem npm run dev.')
