import { cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const read = (path) => readFileSync(path, 'utf8')
const games = JSON.parse(read('games.json'))
const sources = resolve('games')
rmSync('_site', { recursive: true, force: true })
cpSync('site', '_site', { recursive: true })
const cards = []
for (const { slug, name, description, controls } of games) {
  if (!/^[a-z0-9-]+$/.test(slug)) throw Error(slug)
  const cwd = join(sources, slug)
  readFileSync(join('site', 'art', slug + '.webp'))
  const out = resolve('_site', slug)
  execSync('npm run build', { cwd, stdio: 'inherit' })
  cpSync(join(cwd, 'dist'), out, { recursive: true })
  const page = join(out, 'index.html')
  const html = read(page)
  const withIcon = html.includes('rel="icon"')
    ? html
    : html.replace('<title>', '<link rel="icon" href="../star.svg">\n<title>')
  writeFileSync(
    page,
    withIcon.replace(
      '</body>',
      `
    <a href="../" style="position:fixed;bottom:12px;right:12px;z-index:9999;background:#123471df;color:white;border:2px solid white;padding:8px 14px;border-radius:20px;text-decoration:none;font:bold 15px system-ui">← Wróć do gier</a>
  </body>`,
    ),
  )
  cards.push(`
    <article>
      <img src="art/${slug}.webp" width="1774" height="887" alt="">
      <h2>${name}</h2>
      <p>${description}</p>
      <div class="actions">
        <a class="play" href="./${slug}/" aria-label="Zagraj w ${name}"><svg><use href="#play"/></svg>Zagraj</a>
        <button data-help="${slug}" aria-label="Jak grać w ${name}?" title="Jak grać?"><svg><use href="#pad"/></svg></button>
      </div>
      <dialog id="${slug}" aria-labelledby="title-${slug}">
        <button autofocus aria-label="Zamknij" data-close>×</button>
        <h2 id="title-${slug}">${name}</h2>
        <p>Jak grać?</p>
        <dl>${controls.map(([key, action]) => `<div><dt>${key}</dt><dd>${action}</dd></div>`).join('')}</dl>
        <a class="play" href="./${slug}/"><svg><use href="#play"/></svg>Zagraj</a>
      </dialog>
    </article>`)
}
writeFileSync('_site/index.html', read('site/index.html').replace('<!-- games -->', cards.join('\n')))
