import { execFileSync } from 'node:child_process'
import games from '../games.json' with { type: 'json' }

const args = process.argv.slice(2)
for (const { slug } of games) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw Error(slug)
  execFileSync(process.execPath, [process.env.npm_execpath, ...args], {
    cwd: 'games/' + slug,
    stdio: 'inherit',
  })
}
