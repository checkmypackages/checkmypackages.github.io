import { describe, expect, it } from 'vitest'
import fixture from './example/uv.lock?raw'
import { file2graph } from './file2graph'

describe('example uv lockfile', () => {
  it('classifies only license-scanner to tomli as production', async () => {
    const { nodes, edges } = await file2graph(new File([fixture], 'uv.lock'))
    const prod = Object.values(edges).filter(edge => edge.type === 'Prod')
    expect(prod.map(edge => `${nodes[edge.source].name} -> ${nodes[edge.target].name}`)).toEqual(['license-scanner -> tomli'])
    expect(Object.values(edges).filter(edge => edge.type === 'Dev').length).toBeGreaterThan(100)
  })
})
