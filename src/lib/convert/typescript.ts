const IDENT = /^[A-Za-z_$][\w$]*$/

import { isBig, isObj } from '../json'

function pascal(s: string): string {
  const p = s.replace(/[^A-Za-z0-9]+(.)?/g, (_, c: string | undefined) => (c ? c.toUpperCase() : '')).replace(/^./, (c) => c.toUpperCase())
  return /^[A-Za-z_]/.test(p) ? p : 'T' + p
}

function singular(name: string): string {
  if (/ies$/i.test(name)) return name.slice(0, -3) + 'y'
  if (/[^s]s$/i.test(name)) return name.slice(0, -1)
  return name + 'Item'
}

/** TypeScript interfaces that describe the JSON. Keys missing from some array items become optional. */
export function toTypeScript(value: unknown, rootName = 'Root'): string {
  const decls: string[] = []
  const used = new Set<string>()

  const unique = (base: string) => {
    let name = base
    for (let i = 2; used.has(name); i++) name = base + i
    used.add(name)
    return name
  }

  const objectType = (objs: Record<string, unknown>[], name: string): string => {
    const iname = unique(pascal(name) || 'Item')
    const slot = decls.push('') - 1
    const keys: string[] = []
    const seen = new Set<string>()
    for (const o of objs)
      for (const k of Object.keys(o))
        if (!seen.has(k)) {
          seen.add(k)
          keys.push(k)
        }
    const lines = keys.map((k) => {
      const vals = objs.filter((o) => Object.hasOwn(o, k)).map((o) => o[k])
      const opt = vals.length < objs.length ? '?' : ''
      return `  ${IDENT.test(k) ? k : JSON.stringify(k)}${opt}: ${unionType(vals, k)}`
    })
    decls[slot] = `export interface ${iname} {\n${lines.join('\n')}${lines.length ? '\n' : ''}}`
    return iname
  }

  const arrayType = (items: unknown[], name: string): string => {
    if (!items.length) return 'unknown[]'
    const t = unionType(items, singular(name))
    return t.includes(' | ') ? `(${t})[]` : `${t}[]`
  }

  function unionType(vals: unknown[], name: string): string {
    const parts: string[] = []
    const add = (t: string) => parts.includes(t) || parts.push(t)
    const objs = vals.filter(isObj)
    const arrs = vals.filter(Array.isArray)
    // Keep the order in which kinds first appear; all objects share one interface, all arrays one array type
    for (const v of vals) {
      if (isObj(v)) {
        if (v === objs[0]) add(objectType(objs, name))
      } else if (Array.isArray(v)) {
        if (v === arrs[0]) add(arrayType(arrs.flat(), name))
      } else add(v === null ? 'null' : isBig(v) ? 'number' : typeof v)
    }
    return parts.join(' | ') || 'unknown'
  }

  if (isObj(value)) objectType([value], rootName)
  else {
    used.add(rootName)
    const slot = decls.push('') - 1
    decls[slot] = `export type ${rootName} = ${unionType([value], 'Item')}`
  }
  return decls.join('\n\n') + '\n'
}
