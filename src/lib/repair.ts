import { jsonrepair } from 'jsonrepair'
import { parseExact, toJson } from './json'

export type RepairResult = { ok: true; text: string; value: unknown } | { ok: false; message: string }

export function repair(text: string): RepairResult {
  try {
    const fixed = jsonrepair(text)
    return { ok: true, text: fixed, value: parseExact(fixed, JSON.parse(fixed)) }
  } catch (e) {
    return { ok: false, message: (e as Error).message }
  }
}

export function stringify(value: unknown): string {
  return JSON.stringify(toJson(value))
}

export function unstringify(text: string): unknown {
  const inner = JSON.parse(text)
  if (typeof inner !== 'string') throw new Error('Not a JSON string')
  return JSON.parse(inner)
}
