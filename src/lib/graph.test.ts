import { describe, expect, it } from 'vitest'
import { buildGraph } from './graph'
import { SAMPLE } from './sample'

describe('buildGraph', () => {
  it('makes one box per object or array, with values as rows', () => {
    const g = buildGraph(SAMPLE, new Set())
    expect(g.nodes.map((n) => n.path)).toEqual(['$', '$.driver', '$.driver.vehicle', '$.trips', '$.trips[0]', '$.trips[1]', '$.trips[2]'])
    expect(g.nodes[0].rows).toEqual([{ key: 'promo', text: 'null', kind: 'null' }])
    expect(g.edges).toHaveLength(6)
    // children sit to the right of their parent and boxes do not overlap within a column
    expect(g.nodes[1].x).toBeGreaterThan(g.nodes[0].x)
    const col = g.nodes.filter((n) => n.x === g.nodes[4].x).sort((a, b) => a.y - b.y)
    for (let i = 1; i < col.length; i++) expect(col[i].y).toBeGreaterThanOrEqual(col[i - 1].y + col[i - 1].h)
  })

  it('hides children of collapsed boxes and caps the box count', () => {
    expect(buildGraph(SAMPLE, new Set(['$.trips'])).nodes).toHaveLength(4)
    const big = buildGraph(Array.from({ length: 500 }, () => ({ a: 1 })), new Set(), 100)
    expect(big.nodes).toHaveLength(100)
    expect(big.truncated).toBe(true)
  })
})
