import { describe, expect, it } from 'vitest'
import { previewOf } from './preview'

describe('previewOf', () => {
  it('spots images, links, colours and dates', () => {
    expect(previewOf('https://x.com/a/photo.JPG?w=200')).toEqual({ kind: 'image', url: 'https://x.com/a/photo.JPG?w=200' })
    expect(previewOf('https://kradexo.com')).toMatchObject({ kind: 'url' })
    expect(previewOf('#1e90ff')).toEqual({ kind: 'color', color: '#1e90ff' })
    expect(previewOf('rgb(10, 20, 30)')).toMatchObject({ kind: 'color' })
    expect(previewOf('2026-12-08T10:00:00Z')).toMatchObject({ kind: 'date' })
    expect(previewOf('2026-12-08')).toMatchObject({ kind: 'date' })
  })

  it('reads Unix times only for time-like keys', () => {
    expect(previewOf(1765180000, 'exp')).toMatchObject({ kind: 'date' })
    expect(previewOf(1765180000000, 'createdAt')).toMatchObject({ kind: 'date' })
    expect(previewOf(1765180000, 'id')).toBeNull()
  })

  it('ignores ordinary text', () => {
    expect(previewOf('hello')).toBeNull()
    expect(previewOf('#hashtag')).toBeNull()
    expect(previewOf('javascript:alert(1)')).toBeNull()
  })
})
