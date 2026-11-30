import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ROOT, loadDir } from './lib.js'

/** @param {string} value */
const csv = (value) => (/[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value)

/**
 * Writes index.json and indicators.csv from campaigns/ and techniques/.
 * With `check`, writes nothing and returns the files that are out of date.
 * @param {{ check?: boolean }} [options]
 */
export function build(options = {}) {
  const campaigns = loadDir('campaigns').map((c) => c.data)
  const techniques = loadDir('techniques').map((t) => t.data)
  campaigns.sort((a, b) => b.first_seen.localeCompare(a.first_seen) || a.id.localeCompare(b.id))

  const index = `${JSON.stringify({ campaigns, techniques }, null, 2)}\n`
  const rows = [['campaign', 'type', 'value', 'description', 'source']]
  for (const c of campaigns) for (const i of c.indicators) rows.push([c.id, i.type, i.value, i.description, i.source])
  const indicators = `${rows.map((r) => r.map(csv).join(',')).join('\n')}\n`

  /** @type {string[]} */
  const stale = []
  for (const [file, content] of [
    ['index.json', index],
    ['indicators.csv', indicators],
  ]) {
    const path = join(ROOT, file)
    const current = existsSync(path) ? readFileSync(path, 'utf8') : null
    if (current === content) continue
    if (options.check) stale.push(file)
    else writeFileSync(path, content)
  }
  return stale
}

if (import.meta.url === `file://${process.argv[1]}`) {
  build()
  console.log('Wrote index.json and indicators.csv.')
}
