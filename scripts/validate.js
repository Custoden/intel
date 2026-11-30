import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { build } from './build.js'
import { ROOT, loadDir, loadSchema, validate } from './lib.js'

const campaignSchema = loadSchema('campaign.schema.json')
const techniqueSchema = loadSchema('technique.schema.json')
const campaigns = loadDir('campaigns')
const techniques = loadDir('techniques')
const techniqueIds = new Set(techniques.map((t) => t.data.id))

/** @type {string[]} */
const errors = []
const fail = (/** @type {string} */ file, /** @type {string} */ msg) => errors.push(`${file}: ${msg}`)

for (const { file, data } of techniques) {
  for (const e of validate(techniqueSchema, data)) fail(file, e)
  if (`techniques/${data.id}.json` !== file) fail(file, `id ${data.id} does not match the file name`)
}

for (const { file, data } of campaigns) {
  for (const e of validate(campaignSchema, data)) fail(file, e)
  if (`campaigns/${data.id}.json` !== file) fail(file, `id ${data.id} does not match the file name`)
  const sources = new Set((data.sources ?? []).map((/** @type {any} */ s) => s.url))
  if (sources.size !== (data.sources ?? []).length) fail(file, 'duplicate source URL')
  const cited = [...(data.indicators ?? []), ...(data.scale ?? []), ...(data.affected ?? [])]
  for (const item of cited) if (!sources.has(item.source)) fail(file, `cites ${item.source}, which is not in sources`)
  for (const t of data.techniques ?? []) if (!techniqueIds.has(t)) fail(file, `unknown technique ${t}`)
  const seen = new Set()
  for (const i of data.indicators ?? []) {
    const key = `${i.type}:${i.value}`
    if (seen.has(key)) fail(file, `duplicate indicator ${key}`)
    seen.add(key)
    if (/hxxp|\[\.\]|\(\.\)/i.test(i.value)) fail(file, `indicator ${i.value} is defanged; store the exact value`)
  }
  if (data.updated < data.first_seen) fail(file, 'updated is before first_seen')
}

for (const { file } of [...campaigns, ...techniques]) {
  if (readFileSync(join(ROOT, file), 'utf8').includes('\u2014')) fail(file, 'contains an em dash')
}

const stale = build({ check: true })
for (const f of stale) errors.push(`${f} is out of date. Run npm run build.`)

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`${campaigns.length} campaigns and ${techniques.length} techniques are valid.`)
