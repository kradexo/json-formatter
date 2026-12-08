import { isBig, isContainer, toJson } from './json'

export type Stats = {
  type: string
  bytes: number
  minifiedBytes: number
  keys: number
  depth: number
  lines: number
}

const encoder = new TextEncoder()

export function byteSize(text: string) {
  return encoder.encode(text).length
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / 1024 / 1024).toFixed(2)} MB`
}

export function typeLabel(value: unknown) {
  if (Array.isArray(value)) return `Array (${value.length})`
  if (value === null) return 'null'
  return isContainer(value) ? 'Object' : isBig(value) ? 'number' : typeof value
}

export function computeStats(text: string, value: unknown): Stats {
  let keys = 0
  let depth = 0
  const stack: [unknown, number][] = [[value, 0]]
  while (stack.length) {
    const [v, d] = stack.pop()!
    if (d > depth) depth = d
    if (isContainer(v)) {
      const children = Array.isArray(v) ? v : Object.values(v)
      if (!Array.isArray(v)) keys += children.length
      for (const c of children) stack.push([c, d + 1])
    }
  }
  return {
    type: typeLabel(value),
    bytes: byteSize(text),
    minifiedBytes: byteSize(toJson(value)),
    keys,
    depth,
    lines: text.split('\n').length,
  }
}
