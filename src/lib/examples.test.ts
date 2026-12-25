import { describe, expect, it } from 'vitest'
import { stringify } from 'lossless-json'
import { repair } from './repair'
import { EXAMPLES, HOWTO } from './toolContent'
import { TOOLS } from './tools'
import { ABOUT, RELATED, TOOL_FAQ, faqFor } from './toolExtra'

describe('page examples', () => {
  it.each(Object.entries(EXAMPLES))('%s shows what the app really produces', (slug, { before, after }) => {
    expect(TOOLS.some((t) => t.slug === slug)).toBe(true)
    const result = repair(before)
    if (!result.ok) throw new Error(result.message)
    expect(stringify(result.value, null, 2)).toBe(after)
  })

  it('every tool page has how-to steps and short search text', () => {
    for (const t of TOOLS) {
      expect(HOWTO[t.slug], t.slug).toBeDefined()
      expect(t.description.length, t.slug).toBeLessThanOrEqual(165)
    }
  })

  it('every tool page has its own about text, questions and related links', () => {
    const slugs = new Set(TOOLS.map((t) => t.slug))
    for (const t of TOOLS) {
      expect(ABOUT[t.slug]?.length, t.slug).toBeGreaterThanOrEqual(2)
      expect(TOOL_FAQ[t.slug]?.length, t.slug).toBeGreaterThanOrEqual(2)
      expect(RELATED[t.slug]?.length, t.slug).toBeGreaterThanOrEqual(3)
      for (const r of RELATED[t.slug]) expect(slugs.has(r) && r !== t.slug, `${t.slug} -> ${r}`).toBe(true)
    }
  })

  it('no two pages share the same questions', () => {
    const seen = new Set<string>()
    for (const t of TOOLS.filter((x) => x.slug)) for (const [q] of TOOL_FAQ[t.slug]) {
      expect(seen.has(q), q).toBe(false)
      seen.add(q)
    }
    expect(faqFor('json-repair').length).toBeGreaterThan(TOOL_FAQ['json-repair'].length)
  })
})
