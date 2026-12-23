import { describe, expect, it } from 'vitest'
import { filterGraph } from './filterGraph'
import { packagelock2graph } from './packagelock2grah'

describe('dependency type filters', () => {
  it('shows selected connections, their packages, and the project root', () => {
    const nodes = { root: { name: 'root', isRoot: true }, a: { name: 'a' }, b: { name: 'b' } }
    const edges = { prod: { source: 'root', target: 'a', type: 'Prod' }, dev: { source: 'root', target: 'b', type: 'Dev' } }
    expect(Object.keys(filterGraph(nodes, edges, ['Dev']).nodes)).toEqual(['root', 'b'])
    expect(Object.keys(filterGraph(nodes, edges, ['Dev']).edges)).toEqual(['dev'])
    expect(Object.keys(filterGraph(nodes, edges, []).nodes)).toEqual(['root'])
  })
  it('reads bundled dependency names rather than array indexes', async () => {
    const data = { packages: { '': { name: 'root', bundleDependencies: ['a'] }, 'node_modules/a': { version: '1.0.0' } } }
    const result = await packagelock2graph(new File([JSON.stringify(data)], 'package-lock.json'))
    expect(Object.values(result.edges)).toContainEqual({ source: 'root', target: 'a', type: 'Bundle' })
  })
})
