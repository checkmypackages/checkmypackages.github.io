import { defineStore } from 'pinia'
import { Nodes, Edges } from 'v-network-graph'

export type DevGraph = { nodes: Nodes; edges: Edges }
export const addTypes2Nodes = (nodes: Nodes, edges: Edges) => {
    for (const edge in edges) {
        const type = edges[edge].type ? edges[edge].type : null
        const targetNode = nodes[edges[edge].target]
        if (!targetNode) { console.warn(`Target node ${edges[edge].target} not found.`); continue }
        let node_types = 'types' in targetNode ? targetNode.types : []
        if (type && !node_types.includes(type)) { node_types.push(type); targetNode.types = node_types }
    }
}
export const useDevGraphStore = defineStore('devGraph', {
    state: () => ({
        nodes: {
            project: { name: 'my-project', version: '1.0.0', isRoot: true },
            vue: { name: 'vue', version: '3.5.0' }, vite: { name: 'vite', version: '6.0.0' },
            pinia: { name: 'pinia', version: '3.0.0' }, typescript: { name: 'typescript', version: '5.0.0' },
            rollup: { name: 'rollup', version: '4.0.0' }, esbuild: { name: 'esbuild', version: '0.25.0' },
            reactivity: { name: '@vue/reactivity', version: '3.5.0' },
        },
        edges: {
            a: { source: 'project', target: 'vue', type: 'Prod' }, b: { source: 'project', target: 'vite', type: 'Dev' },
            c: { source: 'project', target: 'pinia', type: 'Prod' }, d: { source: 'project', target: 'typescript', type: 'Dev' },
            e: { source: 'vite', target: 'rollup', type: 'Prod' }, f: { source: 'vite', target: 'esbuild', type: 'Optional' },
            g: { source: 'vue', target: 'reactivity', type: 'Prod' }, h: { source: 'pinia', target: 'vue', type: 'Prod' },
        },
    } as DevGraph),
    actions: { setGraph(nodes: Nodes, edges: Edges) { addTypes2Nodes(nodes, edges); this.nodes = nodes; this.edges = edges } },
})

