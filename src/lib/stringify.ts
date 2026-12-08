import { toJson } from './json'

export function stringify(value: unknown): string {
  return JSON.stringify(toJson(value))
}

export function unstringify(text: string): unknown {
  const inner = JSON.parse(text)
  if (typeof inner !== 'string') throw new Error('Not a JSON string')
  return JSON.parse(inner)
}
