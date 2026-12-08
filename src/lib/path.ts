import { isContainer, scalarText } from './json'

const IDENT = /^[A-Za-z_$][\w$]*$/

/** JSONPath of a child, e.g. $.trips[0].id or $["first name"] */
export function childPath(parent: string, key: string | number): string {
  if (typeof key === 'number') return `${parent}[${key}]`
  return IDENT.test(key) ? `${parent}.${key}` : `${parent}[${JSON.stringify(key)}]`
}

export type TreeFilter = { query: string; visible: Set<string>; hits: Set<string> }

/** Paths whose key or primitive value contains the query, plus every ancestor of them. */
export function searchTree(value: unknown, query: string): TreeFilter {
  const q = query.toLowerCase()
  const visible = new Set<string>()
  const hits = new Set<string>()
  const walk = (v: unknown, path: string, key: string | number | undefined, ancestors: string[]) => {
    let hit = key !== undefined && String(key).toLowerCase().includes(q)
    if (!isContainer(v)) hit ||= scalarText(v).toLowerCase().includes(q)
    if (hit) {
      hits.add(path)
      visible.add(path)
      for (const a of ancestors) visible.add(a)
    }
    if (isContainer(v)) {
      const next = [...ancestors, path]
      if (Array.isArray(v)) v.forEach((c, i) => walk(c, childPath(path, i), i, next))
      else for (const [k, c] of Object.entries(v)) walk(c, childPath(path, k), k, next)
    }
  }
  walk(value, '$', undefined, [])
  return { query, visible, hits }
}
