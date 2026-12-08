import { isLosslessNumber, isSafeNumber, LosslessNumber, parse as losslessParse, stringify as losslessStringify } from 'lossless-json'

/**
 * Big numbers: JSON.parse turns 12345678901234567890 into 12345678901234567000.
 * Documents that contain such a number are parsed with lossless-json instead, which keeps
 * the exact digits in a LosslessNumber. Everything that walks a value treats it as a number.
 */
export type BigNumber = LosslessNumber

export const isBig = (v: unknown): v is BigNumber => isLosslessNumber(v)

/** A plain JSON object: not null, not an array, not a big number. */
export const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === 'object' && !Array.isArray(v) && !isLosslessNumber(v)

/** An object or array that has children. */
export const isContainer = (v: unknown): v is Record<string, unknown> | unknown[] => Array.isArray(v) || isObj(v)

const withBig = new WeakSet<object>()

/** Remember that this parsed value holds big numbers, so it is written back with lossless stringify. */
export function markBig<T>(value: T): T {
  if (value && typeof value === 'object') withBig.add(value)
  return value
}

export const hasBig = (value: unknown) => !!value && typeof value === 'object' && withBig.has(value)

// Only re-parse when the text has a long digit run, so normal documents keep the fast native parser
const LONG_NUMBER = /\d{16,}|\d\.\d{16,}|\d[eE][+-]?\d{3,}/

export function parseExact(text: string, nativeValue: unknown): unknown {
  if (!LONG_NUMBER.test(text)) return nativeValue
  let found = false
  const value = losslessParse(text, null, (s) => {
    if (isSafeNumber(s)) return parseFloat(s)
    found = true
    return new LosslessNumber(s)
  })
  return found ? markBig(value) : nativeValue
}

/** JSON.stringify that writes big numbers with all their digits. */
export function toJson(value: unknown, indent?: number | string): string {
  if (!hasBig(value)) return JSON.stringify(value, null, indent)
  return losslessStringify(value, null, indent) ?? ''
}

/** Text shown for a primitive value, big numbers included. */
export const scalarText = (v: unknown) => (isBig(v) ? v.value : String(v))

/** Copy of the value with big numbers turned into their exact digit strings (for YAML and similar). */
export function bigToString(value: unknown): unknown {
  if (isBig(value)) return value.value
  if (Array.isArray(value)) return value.map(bigToString)
  if (isObj(value)) return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, bigToString(v)]))
  return value
}
