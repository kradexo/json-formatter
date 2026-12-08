export type Change =
  | { kind: 'added'; path: string; after: unknown }
  | { kind: 'removed'; path: string; before: unknown }
  | { kind: 'changed'; path: string; before: unknown; after: unknown }

import { isBig, isObj as isObject } from './json'

const sameScalar = (a: unknown, b: unknown) =>
  isBig(a) || isBig(b) ? String(isBig(a) ? a.value : a) === String(isBig(b) ? b.value : b) : Object.is(a, b)

function join(path: string, key: string | number) {
  if (typeof key === 'number') return `${path}[${key}]`
  return /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`
}

// Arrays compare by index, so an inserted element shows as changes at later indexes.
export function diffJson(before: unknown, after: unknown, path = '$', out: Change[] = []): Change[] {
  if (Array.isArray(before) && Array.isArray(after)) {
    const n = Math.max(before.length, after.length)
    for (let i = 0; i < n; i++) {
      const p = join(path, i)
      if (i >= after.length) out.push({ kind: 'removed', path: p, before: before[i] })
      else if (i >= before.length) out.push({ kind: 'added', path: p, after: after[i] })
      else diffJson(before[i], after[i], p, out)
    }
    return out
  }
  if (isObject(before) && isObject(after)) {
    for (const key of Object.keys(before)) {
      const p = join(path, key)
      if (!(key in after)) out.push({ kind: 'removed', path: p, before: before[key] })
      else diffJson(before[key], after[key], p, out)
    }
    for (const key of Object.keys(after)) {
      if (!(key in before)) out.push({ kind: 'added', path: join(path, key), after: after[key] })
    }
    return out
  }
  if (!sameScalar(before, after)) out.push({ kind: 'changed', path, before, after })
  return out
}
