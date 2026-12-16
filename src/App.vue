<script setup lang="ts">
import { computed, ref } from 'vue'
import DependencyGraph from './components/DependencyGraph.vue'
import { file2graph } from './components/helpers/file2graph'
import { useDevGraphStore } from './stores/devGraph'

const graph = useDevGraphStore()
const fileName = ref('')
const error = ref('')
const loading = ref(false)
const dragging = ref(false)
const selected = ref('project')
const selectedNode = computed(() => graph.nodes[selected.value])
const dependencies = computed(() => Object.values(graph.edges).filter(edge => edge.source === selected.value))
const dependents = computed(() => Object.values(graph.edges).filter(edge => edge.target === selected.value))
const packageCount = computed(() => Object.keys(graph.nodes).length)

async function loadFile(file?: File) {
  if (!file) return
  error.value = ''
  if (file.name !== 'package-lock.json') {
    error.value = 'Please choose a file named package-lock.json.'
    return
  }
  loading.value = true
  try {
    const parsed = JSON.parse(await file.text())
    if (!parsed.packages || typeof parsed.packages !== 'object') throw new Error('Unsupported lockfile')
    const result = await file2graph(file)
    if (!Object.keys(result.nodes).length) throw new Error('No packages found')
    graph.setGraph(result.nodes, result.edges)
    fileName.value = file.name
    selected.value = Object.keys(result.nodes).find(key => result.nodes[key].isRoot) ?? Object.keys(result.nodes)[0]
  } catch {
    error.value = 'Could not read this lockfile. Please upload a valid package-lock.json with a packages section.'
  } finally {
    loading.value = false
  }
}
function onFileChange(event: Event) {
  const input = event.target as HTMLInputElement
  void loadFile(input.files?.[0])
  input.value = ''
}
function onDrop(event: DragEvent) {
  dragging.value = false
  void loadFile(event.dataTransfer?.files[0])
}
</script>

<template>
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="#top" aria-label="Check My Packages home"><span class="brand-mark">⬡</span><span>Check My Packages</span></a>
      <span class="nav-active">Package Explorer</span>
      <span class="topbar-note">A clearer view of your dependencies</span>
      <span class="topbar-badge">✦</span>
    </header>

    <main id="top" class="content">
      <section class="hero">
        <div><div class="eyebrow"><span></span> YOUR PROJECT, MAPPED OUT</div><h1>Explore your dependencies<span>.</span></h1><p>Get a clearer picture of the packages behind your project. Upload your lockfile and see how everything connects.</p></div>
        <div class="hero-art" aria-hidden="true"><div class="cube cube-one">⬡</div><div class="cube cube-two">⬡</div><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div></div>
      </section>

      <label class="upload" :class="{ dragging }" @dragover.prevent="dragging = true" @dragleave.prevent="dragging = false" @drop.prevent="onDrop">
        <input type="file" accept=".json,application/json" @change="onFileChange" />
        <span class="upload-icon">⇧</span><strong>{{ loading ? 'Reading your lockfile…' : 'Upload package-lock.json' }}</strong><span>Drag and drop your file here, or <b>browse files</b></span><small>Your file stays in your browser</small>
      </label>
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <div class="file-status"><span class="file-icon">▤</span><strong>{{ fileName || 'Example project' }}</strong><span class="status-dot"></span><span>{{ fileName ? 'Loaded successfully' : 'Sample data · upload a lockfile to get started' }}</span><span class="status-count">{{ packageCount }} packages</span></div>

      <div class="section-heading"><div><div class="eyebrow">PROJECT OVERVIEW</div><h2>See the whole picture</h2></div><p>Click a package to explore its connections.</p></div>
      <div class="workspace">
        <section class="graph-card"><div class="card-heading"><div><span class="heading-icon">⌘</span><strong>Dependency Graph</strong><span class="graph-subtitle">{{ fileName ? 'Your project' : 'Example project' }}</span></div><span class="graph-hint">Scroll to zoom · Drag to explore</span></div><DependencyGraph v-model:selected="selected" /></section>
        <aside class="details-card"><div class="details-top"><span class="package-icon">⬡</span><div><div class="details-label">SELECTED PACKAGE</div><h3>{{ selectedNode?.name || 'Select a package' }}</h3></div></div><template v-if="selectedNode"><div class="version-row"><span>Version</span><strong>{{ selectedNode.version || 'Not specified' }}</strong></div><div class="detail-section"><div class="detail-title">Dependencies <span>{{ dependencies.length }}</span></div><p v-if="!dependencies.length">No dependencies listed.</p><ul v-else><li v-for="(edge, index) in dependencies.slice(0, 7)" :key="index"><span class="mini-dot"></span>{{ edge.target }}</li></ul></div><div class="detail-section"><div class="detail-title">Dependents <span>{{ dependents.length }}</span></div><p v-if="!dependents.length">No dependents listed.</p><ul v-else><li v-for="(edge, index) in dependents.slice(0, 7)" :key="index"><span class="mini-dot lavender"></span>{{ edge.source }}</li></ul></div></template><p v-else class="detail-empty">Select a node in the graph to see its details.</p></aside>
      </div>
      <div class="stats"><div class="stat"><span class="stat-icon">⬡</span><div><strong>{{ packageCount }}</strong><span>Packages</span></div></div><div class="stat"><span class="stat-icon blue">⌁</span><div><strong>{{ Object.keys(graph.edges).length }}</strong><span>Connections</span></div></div><div class="stat stat-message"><span class="stat-icon pale">✧</span><div><strong>Made for curious developers</strong><span>Understand what makes your project tick.</span></div></div></div>
      <footer>CHECK MY PACKAGES <span> A little clarity for your dependencies.</span></footer>
    </main>
  </div>
</template>
