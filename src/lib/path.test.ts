import { describe, expect, it } from 'vitest'
import { childPath, searchTree } from './path'

describe('childPath', () => {
  it('uses dot, index and bracket forms', () => {
    expect(childPath('$', 'trips')).toBe('$.trips')
    expect(childPath('$.trips', 0)).toBe('$.trips[0]')
    expect(childPath('$', 'first name')).toBe('$["first name"]')
  })
})

describe('searchTree', () => {
  const data = { driver: { name: 'Ravi' }, trips: [{ id: 'T-1' }, { id: 'T-2' }] }
  it('finds keys and values case-insensitively and keeps ancestors visible', () => {
    const f = searchTree(data, 't-2')
    expect([...f.hits]).toEqual(['$.trips[1].id'])
    expect(f.visible.has('$.trips')).toBe(true)
    expect(f.visible.has('$.trips[0]')).toBe(false)
  })
  it('matches keys', () => {
    expect([...searchTree(data, 'NAME').hits]).toEqual(['$.driver.name'])
  })
})
