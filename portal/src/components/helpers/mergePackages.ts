import type { Edges, Nodes } from 'v-network-graph'

/** Combine package instances for display after their dependency types are resolved. */
export function mergePackages(nodes: Nodes, edges: Edges, ecosystem: 'npm' | 'python') {
  const merged: Nodes = {}
  const ids = new Map<string, string>()
  const groups = new Map<string, string>()
  const versions = new Map<string, Set<string>>()
  for (const [id, node] of Object.entries(nodes)) {
    const path = String(node.name || id)
    const name = ecosystem === 'npm' && !node.isRoot ? path.split('/node_modules/').pop()! : path
    const normalized = ecosystem === 'python' ? name.toLowerCase().replace(/[-_.]+/g, '-') : name
    // Keep the project itself distinct from a dependency with the same name.
    const key = `${node.isRoot ? 'root:' : 'package:'}${normalized}`
    let target = groups.get(key)
    if (!target) {
      target = id
      groups.set(key, target)
      merged[target] = { ...node, name }
      versions.set(target, new Set())
    }
    ids.set(id, target)
    if (typeof node.version === 'string' && node.version) versions.get(target)!.add(node.version)
  }
  for (const [id, values] of versions) merged[id].version = [...values].join(', ') || undefined
  const mergedEdges: Edges = {}
  const seen = new Set<string>()
  for (const edge of Object.values(edges)) {
    const source = ids.get(edge.source)
    const target = ids.get(edge.target)
    if (!source || !target) continue
    const key = JSON.stringify([source, target, edge.type])
    if (seen.has(key)) continue
    seen.add(key)
    mergedEdges[`merged-${seen.size}`] = { ...edge, source, target }
  }
  return { nodes: merged, edges: mergedEdges }
}
