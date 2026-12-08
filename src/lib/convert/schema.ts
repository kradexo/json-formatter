import { isBig, isObj } from '../json'

type Schema = Record<string, unknown>

function typeName(v: unknown): string {
  if (v === null) return 'null'
  if (Array.isArray(v)) return 'array'
  if (isBig(v)) return /[.eE]/.test(v.value) ? 'number' : 'integer'
  if (typeof v === 'number') return Number.isInteger(v) ? 'integer' : 'number'
  if (isObj(v)) return 'object'
  return typeof v
}

/** One schema that accepts every value in the list. Objects merge; keys missing from some become optional. */
function schemaFor(values: unknown[]): Schema {
  if (!values.length) return {}
  const types = [...new Set(values.map(typeName))]
  // integer and number together are just number
  if (types.includes('integer') && types.includes('number')) types.splice(types.indexOf('integer'), 1)

  const parts: Schema[] = types.map((t) => {
    if (t === 'object') {
      const objs = values.filter(isObj)
      const keys = [...new Set(objs.flatMap((o) => Object.keys(o)))]
      const properties: Schema = {}
      for (const k of keys) properties[k] = schemaFor(objs.filter((o) => Object.hasOwn(o, k)).map((o) => o[k]))
      const required = keys.filter((k) => objs.every((o) => Object.hasOwn(o, k)))
      return { type: 'object', properties, ...(required.length ? { required } : {}) }
    }
    if (t === 'array') {
      const items = values.filter(Array.isArray).flat()
      return items.length ? { type: 'array', items: schemaFor(items) } : { type: 'array' }
    }
    return { type: t }
  })

  if (parts.length === 1) return parts[0]
  // Primitive-only unions stay short: { "type": ["string", "null"] }
  if (parts.every((p) => Object.keys(p).length === 1)) return { type: parts.map((p) => p.type) }
  return { anyOf: parts }
}

export function toJsonSchemaObject(value: unknown): Schema {
  return { $schema: 'https://json-schema.org/draft/2020-12/schema', ...schemaFor([value]) }
}

export function toJsonSchema(value: unknown): string {
  return JSON.stringify(toJsonSchemaObject(value), null, 2)
}
