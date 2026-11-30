import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

export const ROOT = new URL('..', import.meta.url).pathname

/** @param {string} dir */
export function loadDir(dir) {
  if (!existsSync(join(ROOT, dir))) return []
  return readdirSync(join(ROOT, dir))
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((file) => ({ file: `${dir}/${file}`, data: JSON.parse(readFileSync(join(ROOT, dir, file), 'utf8')) }))
}

/** @param {string} name */
export const loadSchema = (name) => JSON.parse(readFileSync(join(ROOT, 'schema', name), 'utf8'))

const DATE = /^\d{4}-\d{2}-\d{2}$/

/**
 * Validates `value` against the subset of JSON Schema used in schema/.
 * @param {any} schema
 * @param {unknown} value
 * @param {string} [path]
 * @returns {string[]}
 */
export function validate(schema, value, path = '') {
  /** @type {string[]} */
  const errors = []
  const at = path || '(root)'
  if (schema.enum && !schema.enum.includes(value)) return [`${at}: must be one of ${schema.enum.join(', ')}`]
  const type = schema.type ?? (schema.properties ? 'object' : schema.items ? 'array' : undefined)
  if (type === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return [`${at}: must be an object`]
    const obj = /** @type {Record<string, unknown>} */ (value)
    for (const key of schema.required ?? []) if (!(key in obj)) errors.push(`${at}: missing ${key}`)
    for (const [key, v] of Object.entries(obj)) {
      const sub = schema.properties?.[key]
      if (sub) errors.push(...validate(sub, v, `${path}.${key}`))
      else if (schema.additionalProperties === false) errors.push(`${at}: unknown property ${key}`)
    }
  } else if (type === 'array') {
    if (!Array.isArray(value)) return [`${at}: must be an array`]
    if (schema.minItems && value.length < schema.minItems) errors.push(`${at}: needs at least ${schema.minItems} items`)
    value.forEach((v, i) => errors.push(...validate(schema.items ?? {}, v, `${path}[${i}]`)))
  } else if (type === 'string') {
    if (typeof value !== 'string' || !value.trim()) return [`${at}: must be a non-empty string`]
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${at}: does not match ${schema.pattern}`)
    if (schema.format === 'date' && (!DATE.test(value) || Number.isNaN(Date.parse(value)))) errors.push(`${at}: must be a YYYY-MM-DD date`)
    if (schema.format === 'uri' && !/^https:\/\/\S+$/.test(value)) errors.push(`${at}: must be an https URL`)
  }
  return errors
}
