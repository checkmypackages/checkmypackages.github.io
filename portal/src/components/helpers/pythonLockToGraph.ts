import { parse } from 'smol-toml'
import type { Nodes, Edges } from 'v-network-graph'

type Item = Record<string, any>
const normalize = (name: string) => name.toLowerCase().replace(/[-_.]+/g, '-')

export function pythonLockToGraph(content: string, format: 'uv' | 'poetry' | 'pylock' | 'pipenv') {
  const data = (format === 'pipenv' ? JSON.parse(content) : parse(content)) as Item
  const packages: Item[] = format === 'pipenv'
    ? [...Object.entries(data.default || {}), ...Object.entries(data.develop || {})].map(([name, value]) => ({ name, ...(value as Item) }))
    : (format === 'pylock' ? data.packages : data.package)
  if (!Array.isArray(packages) || packages.some(item => !item || typeof item.name !== 'string')) throw new Error('Invalid Python lockfile')
  const nodes: Nodes = {}
  const edges: Edges = {}
  const byName = new Map<string, { id: string; version?: string }[]>()
  const entries = packages.map((pkg, index) => {
    const name = normalize(pkg.name)
    const version = typeof pkg.version === 'string' ? pkg.version.replace(/^==/, '') : undefined
    const id = `python:${index}`
    const root = format === 'uv' && (pkg.source?.editable === '.' || pkg.source?.virtual === '.')
    nodes[id] = { name: pkg.name, version, isRoot: root }
    byName.set(name, [...(byName.get(name) || []), { id, version }])
    return { pkg, id }
  })
  let count = 0
  function add(source: string, name: string, type: string, version?: string) {
    let candidates = byName.get(normalize(name)) || []
    if (version) candidates = candidates.filter(item => item.version === version)
    // Do not guess when a name could refer to multiple locked versions.
    if (candidates.length === 1) edges[`python-edge-${++count}`] = { source, target: candidates[0].id, type }
  }
  function addList(source: string, dependencies: unknown, type: string) {
    if (Array.isArray(dependencies)) {
      for (const dep of dependencies) {
        if (typeof dep === 'string') add(source, dep, type)
        else if (dep && typeof dep.name === 'string') add(source, dep.name, type, typeof dep.version === 'string' ? dep.version : undefined)
      }
    } else if (dependencies && typeof dependencies === 'object') {
      for (const name of Object.keys(dependencies)) add(source, name, type)
    }
  }
  for (const { pkg, id } of entries) {
    addList(id, pkg.dependencies, 'Prod')
    for (const deps of Object.values(pkg['optional-dependencies'] || {})) addList(id, deps, 'Optional')
    for (const deps of Object.values(pkg['dev-dependencies'] || {})) addList(id, deps, 'Dev')
  }
  let notice = ''
  if (format === 'pipenv') notice = 'Pipfile.lock lists locked packages but does not record their dependency connections.'
  else if (format === 'poetry') notice = 'Poetry lockfiles do not identify the root project. Conditional or ambiguous connections may be incomplete.'
  else if (format === 'pylock') notice = 'Python lockfiles can omit dependency relationships. Packages without recorded connections are still shown.'
  else notice = 'Conditional dependencies are shown together; unresolved or ambiguous versions are not connected.'
  return { nodes, edges, notice }
}
