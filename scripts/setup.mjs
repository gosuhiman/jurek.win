import { execFileSync } from 'node:child_process'
import games from '../games.json' with { type: 'json' }

for (const { slug, vite } of games) {
  if (!vite) continue
  if (!/^[a-z0-9-]+$/.test(slug)) throw Error(slug)
  execFileSync(process.execPath, [process.env.npm_execpath, 'ci', '--ignore-scripts'], {
    cwd: 'games/' + slug, stdio: 'inherit'
  })
}
