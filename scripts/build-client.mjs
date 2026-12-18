// Builds client.js from the maintainable source fragments in src/client/.
// The built client.js is committed so installing/loading the plugin needs no build step.
// Usage: node scripts/build-client.mjs [--check]
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const repo = path.resolve(here, '..')
const sourceDir = path.join(repo, 'src', 'client')
const target = path.join(repo, 'client.js')
const parts = ['00-head.js', '10-locales.js', '20-shared.js', '30-styles.js', '40-components.js', '50-workbench.js', '60-plugin.js']

const content = parts.map(part => {
  const file = path.join(sourceDir, part)
  if (!fs.existsSync(file)) throw new Error(`Missing client source fragment: src/client/${part}`)
  return fs.readFileSync(file, 'utf8')
}).join('')

if (process.argv.includes('--check')) {
  const current = fs.existsSync(target) ? fs.readFileSync(target, 'utf8') : ''
  if (current !== content) {
    console.error('client.js is out of date with src/client/. Run: npm run build')
    process.exit(1)
  }
  console.log('client.js is up to date with src/client/.')
} else {
  fs.writeFileSync(target, content)
  console.log(`Built client.js (${content.length} chars) from ${parts.length} source fragments.`)
}
