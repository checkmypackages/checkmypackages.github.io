import { Nodes, Edges } from "v-network-graph"

type PackageEntry = {
    name?: string
    version?: string
    dependencies?: Record<string, string>
    devDependencies?: Record<string, string>
    optionalDependencies?: Record<string, string>
    peerDependencies?: Record<string, string>
    bundleDependencies?: string[]
}

// Lockfile package paths reflect Node's nested node_modules resolution. Walk up
// from the dependent package so a bundled or otherwise nested copy wins over a
// hoisted copy with the same name.
function resolveDependency(packagePath: string, dependency: string, packages: Record<string, PackageEntry>): string {
    let current = packagePath
    while (true) {
        const candidate = current ? `${current}/node_modules/${dependency}` : `node_modules/${dependency}`
        if (Object.hasOwn(packages, candidate)) return candidate.replace(/^node_modules\//, "")
        if (!current) break
        const parent = current.lastIndexOf("/node_modules/")
        current = parent < 0 ? "" : current.slice(0, parent)
    }
    // Keep unresolved references as before; the graph view excludes missing nodes.
    return dependency
}

export const packagelock2graph = async (file: File): Promise<{ nodes: Nodes; edges: Edges }> => {
    const json = JSON.parse(await file.text())
    const packages: Record<string, PackageEntry> = json.packages
    const nodes: Nodes = {}
    const edges: Edges = {}
    let edgeCount = 0

    for (const [path, entry] of Object.entries(packages)) {
        const packageName = path ? path.replace(/^node_modules\//, "") : (entry.name || json.name || "root")
        nodes[packageName] = { name: packageName, version: entry.version, isRoot: !path }

        const addEdges = (names: string[], type: string) => {
            for (const name of names) {
                edges[`edge_${++edgeCount}`] = {
                    source: packageName,
                    target: resolveDependency(path, name, packages),
                    type,
                }
            }
        }
        addEdges(Object.keys(entry.dependencies || {}), "Prod")
        addEdges(Object.keys(entry.devDependencies || {}), "Dev")
        addEdges(Object.keys(entry.optionalDependencies || {}), "Optional")
        addEdges(Object.keys(entry.peerDependencies || {}), "Peer")
        addEdges(Array.isArray(entry.bundleDependencies) ? entry.bundleDependencies : [], "Bundle")
    }
    return { nodes, edges }
}
