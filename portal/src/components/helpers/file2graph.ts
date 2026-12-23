import { Nodes, Edges } from "v-network-graph"
import { packagelock2graph } from "./packagelock2grah.ts"
import { pythonLockToGraph } from './pythonLockToGraph.ts'
import { markDevelopmentOnly } from './markDevelopmentOnly.ts'
import { mergePackages } from './mergePackages.ts'

export const file2graph = async (file: File): Promise<{ nodes: Nodes; edges: Edges; notice?: string }> => {
    if (file.name === 'package-lock.json') {
        const data = JSON.parse(await file.text())
        if (!data.packages || typeof data.packages !== 'object' || Array.isArray(data.packages)) throw new Error('Unsupported npm lockfile')
        const result = await packagelock2graph(file)
        return { ...result, ...mergePackages(result.nodes, markDevelopmentOnly(result.nodes, result.edges), 'npm') }
    }
    const format = file.name === 'uv.lock' ? 'uv' : file.name === 'poetry.lock' ? 'poetry' : /^pylock(?:\.[\w-]+)?\.toml$/.test(file.name) ? 'pylock' : file.name === 'Pipfile.lock' ? 'pipenv' : null
    if (!format) throw new Error('Unsupported filename')
    const result = pythonLockToGraph(await file.text(), format)
    return { ...result, ...mergePackages(result.nodes, markDevelopmentOnly(result.nodes, result.edges), 'npm') }
}



