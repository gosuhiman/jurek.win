import { readdirSync } from 'node:fs'

const javascript = readdirSync('src', { recursive: true }).filter((file) => /\.(?:[cm]?js|jsx)$/i.test(file))
if (javascript.length) {
  throw new Error('Use TypeScript for game sources: ' + javascript.join(', '))
}
