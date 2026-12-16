import { describe, expect, it } from 'vitest'
import lockfile from '../../../package-lock.json?raw'
import { packagelock2graph } from './packagelock2grah'

const edgeExists = (edges: Record<string, any>, source: string, target: string, type: string) =>
  Object.values(edges).some(edge => edge.source === source && edge.target === target && edge.type === type)

describe('lockfile dependency resolution', () => {
  it('resolves bundled dependencies and their dependencies to the nearest installed copy', async () => {
    const data = { packages: {
      '': { name: 'root', dependencies: { parent: '1' } },
      'node_modules/parent': { dependencies: { shared: '1', bundled: '1' }, bundleDependencies: ['bundled'] },
      'node_modules/parent/node_modules/bundled': { inBundle: true, dependencies: { shared: '1', outside: '1' } },
      'node_modules/parent/node_modules/shared': { inBundle: true },
      'node_modules/shared': {}, 'node_modules/outside': {},
    } }
    const { edges } = await packagelock2graph(new File([JSON.stringify(data)], 'package-lock.json'))
    expect(edgeExists(edges, 'parent', 'parent/node_modules/bundled', 'Bundle')).toBe(true)
    expect(edgeExists(edges, 'parent', 'parent/node_modules/bundled', 'Prod')).toBe(true)
    expect(edgeExists(edges, 'parent/node_modules/bundled', 'parent/node_modules/shared', 'Prod')).toBe(true)
    expect(edgeExists(edges, 'parent/node_modules/bundled', 'outside', 'Prod')).toBe(true)
  })
  it('connects the bundled packages in this project lockfile to their nested nodes', async () => {
    const content = lockfile
    const { nodes, edges } = await packagelock2graph(new File([content], 'package-lock.json'))
    const bundle = '@tailwindcss/oxide-wasm32-wasi'
    const runtime = `${bundle}/node_modules/@emnapi/runtime`
    const tslib = `${bundle}/node_modules/tslib`
    expect(nodes[runtime]).toBeDefined()
    expect(edgeExists(edges, bundle, runtime, 'Bundle')).toBe(true)
    expect(edgeExists(edges, bundle, runtime, 'Prod')).toBe(true)
    expect(edgeExists(edges, runtime, tslib, 'Prod')).toBe(true)
  })
})

