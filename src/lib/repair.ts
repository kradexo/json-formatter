import { jsonrepair } from 'jsonrepair'
import { parseExact } from './json'

export { stringify, unstringify } from './stringify'

export type RepairResult = { ok: true; text: string; value: unknown } | { ok: false; message: string }

export function repair(text: string): RepairResult {
  try {
    const fixed = jsonrepair(text)
    return { ok: true, text: fixed, value: parseExact(fixed, JSON.parse(fixed)) }
  } catch (e) {
    return { ok: false, message: (e as Error).message }
  }
}

