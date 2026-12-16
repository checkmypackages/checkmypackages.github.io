import type { Edges, Nodes } from 'v-network-graph'

/** Propagate development-only status from project roots without changing shared packages. */
export function markDevelopmentOnly(nodes: Nodes, edges: Edges): Edges {
  const roots = Object.keys(nodes).filter(id => nodes[id].isRoot)
  if (!roots.length) return edges
  const outgoing = new Map<string, { target: string; type: string }[]>()
  for (const edge of Object.values(edges)) {
    if (!nodes[edge.source] || !nodes[edge.target]) continue
    const list = outgoing.get(edge.source) || []
    list.push({ target: edge.target, type: edge.type })
    outgoing.set(edge.source, list)
  }
  function reachable(includeDev: boolean) {
    const seen = new Set(roots)
    const queue = [...roots]
    for (let i = 0; i < queue.length; i++) {
      for (const edge of outgoing.get(queue[i]) || []) {
        if ((!includeDev && edge.type === 'Dev') || seen.has(edge.target)) continue
        seen.add(edge.target)
        queue.push(edge.target)
      }
    }
    return seen
  }
  const production = reachable(false)
  const all = reachable(true)
  return Object.fromEntries(Object.entries(edges).map(([id, edge]) => [id,
    all.has(edge.source) && all.has(edge.target) && (!production.has(edge.source) || !production.has(edge.target))
      ? { ...edge, type: 'Dev', originalType: edge.type }
      : edge,
  ]))
}

