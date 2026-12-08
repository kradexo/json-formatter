import { isObj } from './json'

export type Seg = string | number
export const REMOVE = Symbol('remove')

/** A copy of root with the value at segs replaced (or removed). Untouched branches are shared, not copied. */
export function updateAt(root: unknown, segs: Seg[], next: unknown): unknown {
  if (!segs.length) return next
  const [head, ...rest] = segs
  if (Array.isArray(root) && typeof head === 'number') {
    const copy = root.slice()
    if (rest.length === 0 && next === REMOVE) copy.splice(head, 1)
    else copy[head] = updateAt(root[head], rest, next)
    return copy
  }
  if (isObj(root) && typeof head === 'string') {
    if (rest.length === 0 && next === REMOVE) {
      const { [head]: _gone, ...others } = root
      return others
    }
    return { ...root, [head]: updateAt(root[head], rest, next) }
  }
  throw new Error('Path does not exist')
}

/** What the user typed in an edit box: JSON if it parses, otherwise the plain text as a string. */
export function parseTyped(input: string): unknown {
  try {
    return JSON.parse(input)
  } catch {
    return input
  }
}
