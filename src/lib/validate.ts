export type ParseResult =
  | { kind: 'empty' }
  | { kind: 'ok'; value: unknown }
  | { kind: 'error'; message: string; line: number; col: number; offset: number }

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
    return { kind: 'ok', value: JSON.parse(text) }
  } catch (e) {
    const raw = (e as Error).message
    const offset = errorOffset(text, raw)
    return { kind: 'error', message: cleanMessage(raw), offset, ...lineColAt(text, offset) }
  }
}
