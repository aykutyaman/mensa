import { describe, it, expect } from 'vitest'

describe('vitest smoke', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2)
  })

  it('handles arrays', () => {
    expect([1, 2, 3].map((n) => n * 2)).toEqual([2, 4, 6])
  })
})
