import { describe, expect, it } from 'vitest'
import { markDevelopmentOnly } from './markDevelopmentOnly'

describe('development-only dependencies', () => {
  it('traces dev-only paths through cycles and preserves shared production packages', () => {
    const nodes = Object.fromEntries(['root', 'runtime', 'dev', 'child', 'shared', 'orphan'].map(name => [name, { name, isRoot: name === 'root' }]))
    const edges = {
      runtime: { source: 'root', target: 'runtime', type: 'Prod' },
      dev: { source: 'root', target: 'dev', type: 'Dev' },
      child: { source: 'dev', target: 'child', type: 'Prod' },
      cycle: { source: 'child', target: 'dev', type: 'Optional' },
      prodShared: { source: 'runtime', target: 'shared', type: 'Prod' },
      devShared: { source: 'child', target: 'shared', type: 'Prod' },
      orphan: { source: 'orphan', target: 'orphan', type: 'Prod' },
    }
    const result = markDevelopmentOnly(nodes, edges)
    expect(result.child.type).toBe('Dev')
    expect(result.cycle.type).toBe('Dev')
    expect(result.devShared.type).toBe('Dev')
    expect(result.prodShared.type).toBe('Prod')
    expect(result.orphan.type).toBe('Prod')
    expect(edges.child.type).toBe('Prod')
  })
  it('leaves graphs without a known root unchanged', () => {
    const edges = { edge: { source: 'a', target: 'b', type: 'Prod' } }
    expect(markDevelopmentOnly({ a: { name: 'a' }, b: { name: 'b' } }, edges)).toEqual(edges)
  })
})

