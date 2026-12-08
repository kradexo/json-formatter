import { isBig, isObj } from './json'

/**
 * Dummy data, made two ways:
 *  - likeExample: copies the shape of real JSON and fills it with new values that fit each key
 *  - fromTemplate: a template such as { "name": "name", "age": "integer:18-60" } names the kind of each value
 * A seed makes the output repeatable, so "Regenerate" can change it on purpose.
 */

const FIRST = ['Aarav', 'Vivaan', 'Aditya', 'Arjun', 'Reyansh', 'Ishaan', 'Kabir', 'Rohan', 'Rahul', 'Amit', 'Ananya', 'Diya', 'Saanvi', 'Priya', 'Isha', 'Meera', 'Kavya', 'Riya', 'Neha', 'Pooja', 'Sara', 'John', 'Emma', 'Liam', 'Olivia', 'Noah', 'Mia', 'Lucas', 'Ava', 'Leo']
const LAST = ['Sharma', 'Verma', 'Gupta', 'Singh', 'Kumar', 'Patel', 'Reddy', 'Iyer', 'Nair', 'Mehta', 'Joshi', 'Das', 'Khan', 'Rao', 'Bose', 'Smith', 'Brown', 'Wilson', 'Taylor', 'Martin']
const CITY = ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Jaipur', 'Ahmedabad', 'Lucknow', 'Indore', 'Kochi', 'London', 'New York', 'Dubai', 'Singapore', 'Berlin', 'Toronto']
const COUNTRY = ['India', 'United States', 'United Kingdom', 'Germany', 'Canada', 'Australia', 'Singapore', 'UAE', 'Japan', 'France']
const COMPANY = ['Kradexo', 'Acme', 'Globex', 'Initech', 'Umbrella', 'Stark Industries', 'Wayne Tech', 'Hooli', 'Vandelay', 'Soylent']
const STREET = ['MG Road', 'Park Street', 'Linking Road', 'Brigade Road', 'Main Street', 'High Street', 'Station Road', 'Lake View', 'Hill Road']
const WORDS = ['alpha', 'beta', 'cloud', 'data', 'delta', 'fast', 'green', 'light', 'nova', 'orbit', 'pixel', 'prime', 'quick', 'river', 'smart', 'solar', 'swift', 'urban', 'vivid', 'zen']
const STATUS = ['active', 'inactive', 'pending', 'completed', 'cancelled']
const DOMAINS = ['example.com', 'mail.com', 'test.dev', 'demo.io']

export type Rng = () => number

/** Small seeded random generator (mulberry32). */
export function rng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const int = (r: Rng, min: number, max: number) => Math.floor(r() * (max - min + 1)) + min
const pick = <T,>(r: Rng, list: T[]) => list[Math.floor(r() * list.length)]
const round = (n: number, places: number) => Math.round(n * 10 ** places) / 10 ** places
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function uuid(r: Rng) {
  const h = () => Math.floor(r() * 16).toString(16)
  const s = (n: number) => Array.from({ length: n }, h).join('')
  return `${s(8)}-${s(4)}-4${s(3)}-${'89ab'[int(r, 0, 3)]}${s(3)}-${s(12)}`
}

function isoDate(r: Rng, withTime: boolean) {
  // between 2020-01-01 and 2026-12-31
  const t = Date.UTC(2020, 0, 1) + Math.floor(r() * (Date.UTC(2026, 11, 31) - Date.UTC(2020, 0, 1)))
  const d = new Date(t)
  return withTime ? d.toISOString().replace(/\.\d{3}Z$/, 'Z') : d.toISOString().slice(0, 10)
}

function sentence(r: Rng, words: number) {
  return cap(Array.from({ length: words }, () => pick(r, WORDS)).join(' ')) + '.'
}

/** Kinds a template can name. Aliases map onto these. */
const KINDS: Record<string, (r: Rng, ctx: { index: number; arg?: string }) => unknown> = {
  string: (r) => pick(r, WORDS) + ' ' + pick(r, WORDS),
  word: (r) => pick(r, WORDS),
  name: (r) => `${pick(r, FIRST)} ${pick(r, LAST)}`,
  firstname: (r) => pick(r, FIRST),
  lastname: (r) => pick(r, LAST),
  username: (r) => `${pick(r, FIRST).toLowerCase()}${int(r, 1, 999)}`,
  email: (r) => `${pick(r, FIRST).toLowerCase()}.${pick(r, LAST).toLowerCase()}@${pick(r, DOMAINS)}`,
  phone: (r) => `+91 ${int(r, 6, 9)}${String(int(r, 0, 999999999)).padStart(9, '0')}`,
  city: (r) => pick(r, CITY),
  country: (r) => pick(r, COUNTRY),
  address: (r) => `${int(r, 1, 250)}, ${pick(r, STREET)}, ${pick(r, CITY)}`,
  zip: (r) => String(int(r, 110001, 855999)),
  company: (r) => pick(r, COMPANY),
  url: (r) => `https://${pick(r, WORDS)}.${pick(r, DOMAINS)}/${pick(r, WORDS)}`,
  image: (r, c) => `https://picsum.photos/seed/${int(r, 1, 9999) + c.index}/400/300`,
  avatar: (r, c) => `https://i.pravatar.cc/150?img=${(int(r, 0, 69) + c.index) % 70}`,
  color: (r) => '#' + int(r, 0, 0xffffff).toString(16).padStart(6, '0'),
  ip: (r) => `${int(r, 1, 223)}.${int(r, 0, 255)}.${int(r, 0, 255)}.${int(r, 1, 254)}`,
  uuid: (r) => uuid(r),
  id: (_r, c) => c.index + 1,
  number: (r, c) => {
    const [min, max] = range(c.arg, 0, 1000)
    return round(min + r() * (max - min), 2)
  },
  integer: (r, c) => {
    const [min, max] = range(c.arg, 0, 1000)
    return int(r, min, max)
  },
  price: (r, c) => {
    const [min, max] = range(c.arg, 10, 5000)
    return round(min + r() * (max - min), 2)
  },
  age: (r) => int(r, 18, 70),
  rating: (r) => round(1 + r() * 4, 1),
  boolean: (r) => r() < 0.5,
  date: (r) => isoDate(r, false),
  datetime: (r) => isoDate(r, true),
  timestamp: (r) => Math.floor(Date.parse(isoDate(r, true)) / 1000),
  status: (r) => pick(r, STATUS),
  sentence: (r) => sentence(r, int(r, 5, 10)),
  paragraph: (r) => Array.from({ length: int(r, 2, 4) }, () => sentence(r, int(r, 6, 12))).join(' '),
  null: () => null,
}
const ALIAS: Record<string, string> = {
  str: 'string', text: 'sentence', title: 'sentence', description: 'paragraph', int: 'integer', float: 'number', decimal: 'number',
  amount: 'price', bool: 'boolean', first_name: 'firstname', last_name: 'lastname', fullname: 'name', mobile: 'phone',
  pincode: 'zip', postcode: 'zip', link: 'url', website: 'url', photo: 'image', picture: 'image', hex: 'color', guid: 'uuid',
}

function range(arg: string | undefined, min: number, max: number): [number, number] {
  const m = /^(-?[\d.]+)\s*-\s*(-?[\d.]+)$/.exec(arg ?? '')
  return m ? [Number(m[1]), Number(m[2])] : [min, max]
}

/** Kind of value that a key name suggests, e.g. "userEmail" → email. */
function kindForKey(key: string): string | null {
  // id, userId, order_id, ID — but not words that merely end in "id" such as paid or valid
  if (/^id$|Id$|_id$|ID$/i.test(key) && !/[a-z]id$/.test(key)) return 'id-like'
  const k = key.toLowerCase().replace(/[^a-z]/g, '')
  const rules: [RegExp, string][] = [
    [/email|mail$/, 'email'],
    [/phone|mobile|contact/, 'phone'],
    [/firstname|fname/, 'firstname'],
    [/lastname|surname|lname/, 'lastname'],
    [/username|login|handle/, 'username'],
    [/name$/, 'name'],
    [/city|town/, 'city'],
    [/country/, 'country'],
    [/address|street/, 'address'],
    [/zip|pincode|postcode|postal/, 'zip'],
    [/company|org|employer/, 'company'],
    [/avatar/, 'avatar'],
    [/image|photo|picture|thumbnail|img/, 'image'],
    [/url|link|website|href/, 'url'],
    [/colou?r/, 'color'],
    [/^ip|ipaddress/, 'ip'],
    [/uuid|guid/, 'uuid'],
    [/status|state/, 'status'],
    [/description|bio|about|summary|body|content/, 'paragraph'],
    [/title|subject|headline|note|comment/, 'sentence'],
  ]
  for (const [re, kind] of rules) if (re.test(k)) return kind
  return null
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/
const DATETIME_RE = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/

const EMAIL_RE = /^[\w.+-]+@([\w-]+\.[\w.]+)$/
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '')

/** Makes one record's email and username belong to the person named in that record ("Neha Sharma" → neha.sharma@…). */
function samePerson(o: Record<string, unknown>): Record<string, unknown> {
  let first = ''
  let last = ''
  for (const [k, v] of Object.entries(o)) {
    if (typeof v !== 'string') continue
    const kind = kindForKey(k)
    if (kind === 'name' && /^\p{L}+( \p{L}+)+$/u.test(v)) {
      first = v.split(' ')[0]
      last = v.split(' ').slice(1).join('')
    } else if (kind === 'firstname') first = v
    else if (kind === 'lastname') last = v
  }
  if (!first) return o
  for (const [k, v] of Object.entries(o)) {
    if (typeof v !== 'string') continue
    const kind = kindForKey(k)
    const mail = EMAIL_RE.exec(v)
    if (kind === 'email' && mail) o[k] = `${slug(first)}${last ? '.' + slug(last) : ''}@${mail[1]}`
    else if (kind === 'username' && /^[a-z]+\d*$/.test(v)) o[k] = slug(first) + (/\d+$/.exec(v)?.[0] ?? '')
  }
  return o
}

/** A new value of the same type and look as the example, chosen from the key name when it helps. */
function like(example: unknown, key: string, r: Rng, index: number): unknown {
  if (example === null) return null
  if (Array.isArray(example)) {
    if (!example.length) return []
    const n = Math.max(1, example.length + int(r, -1, 1))
    return Array.from({ length: n }, (_, i) => like(example[i % example.length], key, r, i))
  }
  if (isObj(example)) return samePerson(Object.fromEntries(Object.entries(example).map(([k, v]) => [k, like(v, k, r, index)])))
  if (typeof example === 'boolean') return r() < 0.5
  const kind = kindForKey(key)
  if (typeof example === 'number' || isBig(example)) {
    const n = isBig(example) ? Number(example.value) : example
    if (kind === 'id-like' && Number.isInteger(n)) return n + index
    if (n >= 1e9 && n < 1e10 && Number.isInteger(n)) return KINDS.timestamp(r, { index })
    const scale = Math.max(1, Math.abs(n))
    const v = n + (r() - 0.5) * scale
    return Number.isInteger(n) ? Math.round(Math.abs(v)) * Math.sign(n || 1) : round(v, decimals(n))
  }
  if (typeof example === 'string') {
    if (kind === 'id-like') {
      // keep the look: "T-901" → "T-902", otherwise a uuid
      const m = /^(.*?)(\d+)$/.exec(example)
      return m ? m[1] + String(Number(m[2]) + index).padStart(m[2].length, '0') : /^[0-9a-f-]{36}$/i.test(example) ? uuid(r) : example + '-' + (index + 1)
    }
    if (DATETIME_RE.test(example)) return isoDate(r, true)
    if (DATE_RE.test(example)) return isoDate(r, false)
    if (/^[\w.+-]+@[\w-]+\.[\w.]+$/.test(example)) return KINDS.email(r, { index })
    if (/^https?:\/\//.test(example)) return kind === 'image' || kind === 'avatar' ? KINDS[kind](r, { index }) : KINDS.url(r, { index })
    if (/^#[0-9a-f]{6}$/i.test(example)) return KINDS.color(r, { index })
    if (kind && KINDS[kind]) return KINDS[kind](r, { index })
    // a short word list such as "completed" / "cancelled": keep the value, sometimes pick a status
    if (/^[a-z_]+$/.test(example) && example.length < 16) return kindForKey(key) === 'status' ? pick(r, STATUS) : example
    const words = Math.max(1, example.split(/\s+/).length)
    return words > 3 ? sentence(r, words) : cap(Array.from({ length: words }, () => pick(r, WORDS)).join(' '))
  }
  return example
}

const decimals = (n: number) => Math.min(4, (String(n).split('.')[1] ?? '').length || 0)

/** count new records shaped like the example. An array example uses its first item as the shape. */
export function likeExample(example: unknown, count: number, seed = 1): unknown[] {
  const r = rng(seed)
  const shape = Array.isArray(example) && example.length ? example[0] : example
  return Array.from({ length: count }, (_, i) => like(shape, '', r, i))
}

/** count records from a template whose string values name a kind, e.g. "email" or "integer:1-100" or "red|green|blue". */
export function fromTemplate(template: unknown, count: number, seed = 1): { data: unknown[]; unknown: string[] } {
  const r = rng(seed)
  const unknownKinds = new Set<string>()
  const fill = (t: unknown, index: number): unknown => {
    if (Array.isArray(t)) {
      if (!t.length) return []
      return Array.from({ length: int(r, 1, 4) }, (_, i) => fill(t[i % t.length], i))
    }
    if (isObj(t)) return samePerson(Object.fromEntries(Object.entries(t).map(([k, v]) => [k, fill(v, index)])))
    if (typeof t !== 'string') return t // numbers, booleans and null are kept as fixed values
    if (t.includes('|')) return pick(r, t.split('|').map((s) => s.trim()))
    const [rawKind, arg] = t.split(':', 2)
    const kind = rawKind.trim().toLowerCase().replace(/[\s-]/g, '')
    const fn = KINDS[ALIAS[kind] ?? kind]
    if (!fn) {
      unknownKinds.add(t)
      return t
    }
    return fn(r, { index, arg: arg?.trim() })
  }
  const data = Array.from({ length: count }, (_, i) => fill(template, i))
  return { data, unknown: [...unknownKinds] }
}

export const TEMPLATE_KINDS = Object.keys(KINDS)

export const EXAMPLE_TEMPLATE = `{
  "id": "id",
  "name": "name",
  "email": "email",
  "age": "integer:18-60",
  "city": "city",
  "salary": "price:20000-150000",
  "active": "boolean",
  "role": "admin|editor|viewer",
  "joined": "date",
  "tags": ["word"]
}`
