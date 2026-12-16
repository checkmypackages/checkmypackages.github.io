<script setup lang="ts">
import * as vNG from 'v-network-graph'
import { ForceLayout, ForceNodeDatum, ForceEdgeDatum } from 'v-network-graph/lib/force-layout'
import { reactive } from 'vue'
import { useDevGraphStore } from '../stores/devGraph'

const selected = defineModel<string>('selected', { required: true })
const graph = useDevGraphStore()
const configs = reactive(vNG.defineConfigs({
  view: { scalingObjects: true, minZoomLevel: 0.1, maxZoomLevel: 4, layoutHandler: new ForceLayout({
    positionFixedByDrag: false,
    createSimulation: (d3, nodes, edges) => d3.forceSimulation(nodes)
      .force('edge', d3.forceLink<ForceNodeDatum, ForceEdgeDatum>(edges).id(d => d.id).distance(130).strength(0.5))
      .force('charge', d3.forceManyBody().strength(-600)).force('center', d3.forceCenter().strength(0.1)).alphaMin(0.01),
  }) },
  node: { selectable: 1, normal: { radius: node => node.isRoot ? 27 : 20, color: node => node.isRoot ? '#5142da' : '#dedbff' },
    hover: { color: '#b8afff' }, selected: { color: '#5142da' }, label: { visible: true, color: '#29234f', fontSize: 12, margin: 8 } },
  edge: { normal: { color: '#a9a0f4', width: 1.5 } },
}))
function updateSelection(nodes: string[]) { if (nodes.length) selected.value = nodes[0] }
</script>
<template><v-network-graph class="graph" :nodes="graph.nodes" :edges="graph.edges" :configs="configs" :selected-nodes="selected ? [selected] : []" @update:selected-nodes="updateSelection" /></template>

