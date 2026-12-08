import { describe, expect, it } from 'vitest'
import { restoreOrder, sortDeep } from './format'

describe('restoreOrder', () => {
  it('brings back the original key order at every level', () => {
    const original = { z: 1, a: { y: 2, b: 3 }, m: [{ q: 1, c: 2 }] }
    const back = restoreOrder(sortDeep(original), original)
    expect(JSON.stringify(back)).toBe(JSON.stringify(original))
  })

  it('keeps edits made while sorted, new keys after the known ones', () => {
    const original = { z: 1, a: 2 }
    const edited = { a: 5, new: true, z: 1 }
    expect(JSON.stringify(restoreOrder(edited, original))).toBe('{"z":1,"a":5,"new":true}')
  })
})
