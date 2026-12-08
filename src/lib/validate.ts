import { errorHint } from './hints'
import { parseExact } from './json'

export type ParseResult =
  | { kind: 'empty' }
  | { kind: 'ok'; value: unknown }
  | { kind: 'error'; message: string; line: number; col: number; offset: number; hint: string | null }

export function lineColAt(text: string, offset: number) {
  const before = text.slice(0, offset).split('\n')
  return { line: before.length, col: before[before.length - 1].length + 1 }
}

// Engines word JSON.parse errors differently; recover an offset from whichever form appears.
function errorOffset(text: string, message: string): number {
  const pos = /position (\d+)/i.exec(message)
  if (pos) return Math.min(+pos[1], text.length)
  const lc = /line (\d+) column (\d+)/i.exec(message)
  if (lc) {
    const lines = text.split('\n')
    const line = Math.min(+lc[1], lines.length)
    let offset = 0
    for (let i = 0; i < line - 1; i++) offset += lines[i].length + 1
    return Math.min(offset + +lc[2] - 1, text.length)
  }
  // Chrome leaves the position out for some errors ("Unexpected token 'T', ..."), so find it ourselves
  return scanErrorOffset(text)
}

/** Offset of the first character a strict JSON parser rejects (text.length when it ends early). */
export function scanErrorOffset(text: string): number {
  let i = 0
  const fail = () => {
    throw i
  }
  const ws = () => {
    while (i < text.length && ' \t\n\r'.includes(text[i])) i++
  }
  const str = () => {
    i++
    while (i < text.length && text[i] !== '"') {
      if (text.charCodeAt(i) < 0x20) fail()
      if (text[i] === '\\') {
        i++
        if (text[i] === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i + 1, i + 5))) fail()
          i += 4
        } else if (!'"\\/bfnrt'.includes(text[i] ?? 'x')) fail()
      }
      i++
    }
    if (i >= text.length) fail()
    i++
  }
  const value = (): void => {
    ws()
    const c = text[i]
    if (c === '{') {
      i++
      ws()
      if (text[i] === '}') return void i++
      for (;;) {
        ws()
        if (text[i] !== '"') fail()
        str()
        ws()
        if (text[i] !== ':') fail()
        i++
        value()
        ws()
        if (text[i] === ',') i++
        else if (text[i] === '}') return void i++
        else fail()
      }
    }
    if (c === '[') {
      i++
      ws()
      if (text[i] === ']') return void i++
      for (;;) {
        value()
        ws()
        if (text[i] === ',') i++
        else if (text[i] === ']') return void i++
        else fail()
      }
    }
    if (c === '"') return str()
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?|^true|^false|^null/.exec(text.slice(i, i + 400))
    if (!m) fail()
    i += m![0].length
  }
  try {
    value()
    ws()
    if (i < text.length) fail()
  } catch (at) {
    return Math.min(at as number, text.length)
  }
  return text.length
}

function cleanMessage(message: string) {
  return message
    .replace(/^JSON\.parse:\s*/, '')
    .replace(/\s*in JSON at position \d+.*$/i, '')
    .replace(/\s*at line \d+ column \d+.*$/i, '')
    .replace(/^(.)/, (c) => c.toUpperCase())
}

export function parseJson(text: string): ParseResult {
  if (!text.trim()) return { kind: 'empty' }
  try {
    return { kind: 'ok', value: parseExact(text, JSON.parse(text)) }
  } catch (e) {
    const raw = (e as Error).message
    const offset = errorOffset(text, raw)
    return { kind: 'error', message: cleanMessage(raw), offset, hint: errorHint(text, offset), ...lineColAt(text, offset) }
  }
}
