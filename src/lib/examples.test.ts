import { describe, expect, it } from 'vitest'
import { stringify } from 'lossless-json'
import { repair } from './repair'
import { EXAMPLES, HOWTO } from './toolContent'
import { TOOLS } from './tools'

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
})
