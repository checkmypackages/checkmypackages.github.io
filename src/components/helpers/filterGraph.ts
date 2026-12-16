import type { Edges, Nodes } from 'v-network-graph'

export const dependencyLabels: Record<string, string> = {
  Prod: 'Production', Dev: 'Development', Optional: 'Optional', Peer: 'Peer', Bundle: 'Bundled',
}

export function filterGraph(nodes: Nodes, edges: Edges, types: string[]) {
  const visibleEdges: Edges = {}
  const visibleIds = new Set<string>()
  const connected = new Set(Object.values(edges).flatMap(edge => [edge.source, edge.target]))
  for (const [id, node] of Object.entries(nodes)) if (node.isRoot || !connected.has(id)) visibleIds.add(id)
  for (const [id, edge] of Object.entries(edges)) {
    if (types.includes(edge.type) && nodes[edge.source] && nodes[edge.target]) {
      visibleEdges[id] = edge
      visibleIds.add(edge.source)
      visibleIds.add(edge.target)
    }
  }
  const visibleNodes: Nodes = {}
  for (const id of visibleIds) visibleNodes[id] = nodes[id]
  return { nodes: visibleNodes, edges: visibleEdges }
}

