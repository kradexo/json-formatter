/** A plain-language fix for the most common JSON mistakes, looked up from the text around the error. */
export function errorHint(text: string, offset: number): string | null {
  const rest = text.slice(offset)
  const before = text.slice(0, offset).trimEnd()
  const prev = before.at(-1) ?? ''
  const ch = rest[0] ?? ''

  if (!text.slice(offset).trim()) return 'The JSON ends too early: a closing }, ] or " is missing.'
  if (/^\/[/*]/.test(rest)) return 'JSON does not allow comments. Remove the // or /* */ part.'
  if (/^(True|False|None|undefined|NaN|Infinity)\b/.test(rest))
    return 'Use true, false or null in lowercase. undefined, NaN and Infinity are not allowed in JSON.'
  if ((ch === '}' || ch === ']') && prev === ',') return `Remove the trailing comma before ${ch}.`
  if (ch === "'") return 'JSON needs double quotes. Replace \' with ".'
  if (/[A-Za-z_$]/.test(ch) && (prev === '{' || prev === ',')) return 'Put the key in double quotes, for example "name".'
  if (ch === ',' && (prev === ',' || prev === '[' || prev === '{')) return 'There is an extra comma here.'
  if (/["{[\d-]/.test(ch) && /["}\]\de]|true|false|null$/.test(before)) return 'A comma is missing between these two items.'
  if (ch === '=' || (ch === ':' && prev === ':')) return 'Use a single colon between key and value, like "key": value.'
  if (ch && ch.charCodeAt(0) < 0x20) return 'Line breaks and tabs inside a string must be written as \\n and \\t.'
  return null
}
