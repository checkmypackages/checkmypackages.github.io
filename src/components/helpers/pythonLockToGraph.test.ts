import { describe, expect, it } from 'vitest'
import { file2graph } from './file2graph'
import { filterGraph } from './filterGraph'

const load = (name: string, text: string) => file2graph(new File([text], name))
describe('Python lockfiles', () => {
  it('reads uv packages, groups, and a local root', async () => {
    const result = await load('uv.lock', `version = 1
[[package]]
name = "project"
version = "1.0"
source = { editable = "." }
dependencies = [{ name = "requests" }]
[package.dev-dependencies]
test = [{ name = "pytest" }]
[[package]]
name = "requests"
version = "2.0"
[[package]]
name = "pytest"
version = "8.0"`)
    expect(Object.values(result.nodes).find(n => n.isRoot)?.name).toBe('project')
    expect(Object.values(result.edges).map(e => e.type)).toEqual(['Prod', 'Dev'])
  })
  it('reads Poetry dependency tables and keeps disconnected packages visible', async () => {
    const result = await load('poetry.lock', `[[package]]
name = "requests"
version = "2.0"
[package.dependencies]
charset-normalizer = ">=2"
[[package]]
name = "charset-normalizer"
version = "3.0"
[[package]]
name = "alone"
version = "1.0"`)
    expect(Object.keys(result.edges)).toHaveLength(1)
    expect(Object.keys(filterGraph(result.nodes, result.edges, ['Prod']).nodes)).toHaveLength(3)
  })
  it('reads pylock dependency tables and supports files without relationships', async () => {
    const result = await load('pylock.test.toml', `lock-version = "1.0"
[[packages]]
name = "one"
version = "1.0"
[[packages.dependencies]]
name = "two"
[[packages]]
name = "two"
version = "2.0"`)
    expect(Object.keys(result.edges)).toHaveLength(1)
    const isolated = await load('pylock.toml', `[[packages]]\nname = "one"\nversion = "1.0"`)
    expect(Object.keys(filterGraph(isolated.nodes, isolated.edges, []).nodes)).toHaveLength(1)
  })
  it('reads Pipenv package lists without inventing connections', async () => {
    const result = await load('Pipfile.lock', JSON.stringify({ default: { requests: { version: '==2.0' } }, develop: { pytest: { version: '==8.0' } } }))
    expect(Object.keys(result.nodes)).toHaveLength(2)
    expect(Object.keys(result.edges)).toHaveLength(0)
  })
  it('does not guess between multiple locked versions', async () => {
    const result = await load('uv.lock', `[[package]]\nname = "root"\ndependencies = [{ name = "foo" }]\n[[package]]\nname = "foo"\nversion = "1"\n[[package]]\nname = "foo"\nversion = "2"`)
    expect(Object.keys(result.edges)).toHaveLength(0)
  })
})
