import { describe, it, expect } from 'vitest'
import { CATEGORY_TREE, ALL_CATEGORY_NAMES, slugify, findIn, parentIn, findCategory, parentOf, topicOf } from '../../lib/categories'

describe('slugify', () => {
  it.each([['Model 3', 'model-3'], ['Software, FSD & AI Updates', 'software-fsd-ai-updates'], ['  --Hi--  ', 'hi'], ['Upcoming & Commercial', 'upcoming-commercial']])('%s', (i, o) => expect(slugify(i)).toBe(o))
  it('accents/non-latin collapse to empty (posts with such titles need a fallback slug)', () => { expect(slugify('日本語')).toBe(''); expect(slugify('Ünï')).toBe('n') })
})
describe('CATEGORY_TREE integrity', () => {
  it('has 6 main categories (as the CMS description says)', () => expect(CATEGORY_TREE).toHaveLength(6))
  it('every slug is unique across parents and children', () => {
    const slugs = CATEGORY_TREE.flatMap((p) => [p.slug, ...p.children.map((c) => c.slug)]); expect(new Set(slugs).size).toBe(slugs.length)
  })
  it('every name is unique', () => expect(new Set(ALL_CATEGORY_NAMES).size).toBe(ALL_CATEGORY_NAMES.length))
  it('slugs are url safe and non-empty', () => { for (const s of CATEGORY_TREE.flatMap((p) => [p.slug, ...p.children.map((c) => c.slug)])) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/) })
  it('"Breaking News" (the post default) exists', () => expect(ALL_CATEGORY_NAMES).toContain('Breaking News'))
})
describe('lookups', () => {
  const child = CATEGORY_TREE[0].children[0], parent = CATEGORY_TREE[0]
  it('findIn finds a parent', () => expect(findIn(CATEGORY_TREE, parent.slug)?.kind).toBe('parent'))
  it('findIn finds a child with its parent', () => { const f: any = findIn(CATEGORY_TREE, child.slug); expect(f?.kind).toBe('child'); expect(f.parent.slug).toBe(parent.slug) })
  it('findIn unknown -> undefined', () => expect(findIn(CATEGORY_TREE, 'nope')).toBeUndefined())
  it('parentIn works for child and parent names', () => { expect(parentIn(CATEGORY_TREE, child.name)?.name).toBe(parent.name); expect(parentIn(CATEGORY_TREE, parent.name)?.name).toBe(parent.name) })
  it('findCategory / parentOf agree with findIn', () => { expect(findCategory(child.slug)?.kind).toBe('child'); expect(parentOf(child.name)?.name).toBe(parent.name) })
  it('a parent page lists all child names (cat.names)', () => { const f: any = findIn(CATEGORY_TREE, parent.slug); expect(f.names).toEqual(expect.arrayContaining([parent.name, child.name])) })
  it('topicOf never throws', () => expect(() => topicOf('x', 'y')).not.toThrow())
})
