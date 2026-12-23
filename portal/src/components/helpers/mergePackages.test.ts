import { describe, expect, it } from 'vitest'
import { mergePackages } from './mergePackages'
import { file2graph } from './file2graph'
import fixture from './example/uv.lock?raw'

describe('merging package instances', () => {
  it('merges Python name variants and versions while retaining connections and types', () => {
    const nodes = { root: { name: 'project', isRoot: true }, a: { name: 'Pytest', version: '8' }, b: { name: 'pytest', version: '9' }, c: { name: 'other' } }
    const edges = { one: { source: 'root', target: 'a', type: 'Dev' }, two: { source: 'c', target: 'b', type: 'Prod' }, duplicate: { source: 'root', target: 'b', type: 'Dev' } }
    const result = mergePackages(nodes, edges, 'python')
    expect(Object.keys(result.nodes)).toHaveLength(3)
    expect(result.nodes.a.version).toBe('8, 9')
    expect(Object.values(result.edges).map(e => [e.source, e.target, e.type])).toEqual([['root', 'a', 'Dev'], ['c', 'a', 'Prod']])
  })
  it('merges nested npm copies without confusing scoped names', () => {
    const result = mergePackages({ a: { name: '@scope/pkg', version: '1' }, b: { name: 'parent/node_modules/@scope/pkg', version: '2' } }, {}, 'npm')
    expect(Object.values(result.nodes)).toMatchObject([{ name: '@scope/pkg', version: '1, 2' }])
  })
  it('shows pytest once for the example uv lockfile', async () => {
    const result = await file2graph(new File([fixture], 'uv.lock'))
    const pytest = Object.entries(result.nodes).filter(([, node]) => node.name === 'pytest')
    expect(pytest).toHaveLength(1)
    expect(String(pytest[0][1].version)).toContain(',')
    expect(Object.values(result.edges).filter(edge => edge.target === pytest[0][0]).length).toBeGreaterThan(0)
  })
})
