import { Nodes, Edges } from "v-network-graph"

function addEdges(dependencies: { [key: string]: string }, edges: Edges, packageName: string, type: string) {
    for (const dep in dependencies) {
        const edgeId = `edge_${Object.keys(edges).length + 1}`
        edges[edgeId] = { source: packageName, target: dep, type }
    }
}

function getDependencies(packageEntry: any, dependencyType: string, packageName: string) {
    let dependencies = packageEntry[dependencyType] || {}
    const bundleDependencies = packageEntry.bundleDependencies || []
    for (const dep in dependencies) {
        if (bundleDependencies.includes(dep)) {
            const versionDep = dependencies[dep]
            delete dependencies[dep]
            const newName = `${packageName}/node_modules/${dep}`
            dependencies[newName] = versionDep
        }

        if (packageEntry.inBundle) {
            const versionDep = dependencies[dep]
            delete dependencies[dep]
            const newName = `${packageName.split("/node_modules/")[0]}/node_modules/${dep}`
            dependencies[newName] = versionDep
        }
    }
    return dependencies
}
export const packagelock2graph = async (file: File): Promise<{ nodes: Nodes; edges: Edges; }> => {
    // Implement the logic to convert a file to a graph representation
    console.log(file); // For now, just log the file to the console
    const content = await file.text()
    const json = JSON.parse(content)
    let nodes: Nodes = {}
    let edges: Edges = {}

    for (const key in json.packages) {
        const packageEntry = json.packages[key]
        let packageName: string
        let packageProperties = { version: packageEntry.version, isRoot: false }
        if (key === "") {
            packageName = packageEntry.name
            packageProperties.isRoot = true
        } else {
            packageName = key.replace("node_modules/", "")
        }
        nodes[packageName] = { name: packageName, ...packageProperties }

        const dependencies = getDependencies(packageEntry, "dependencies", packageName)
        addEdges(dependencies, edges, packageName, "Prod")
        const devDependencies = getDependencies(packageEntry, "devDependencies", packageName)
        addEdges(devDependencies, edges, packageName, "Dev")
        const optionalDependencies = getDependencies(packageEntry, "optionalDependencies", packageName)
        addEdges(optionalDependencies, edges, packageName, "Optional")
        const peerDependencies = getDependencies(packageEntry, "peerDependencies", packageName)
        addEdges(peerDependencies, edges, packageName, "Peer")
        const bundleDependencies = Object.fromEntries((Array.isArray(packageEntry.bundleDependencies) ? packageEntry.bundleDependencies : []).map((name: string) => [name, ""]))
        addEdges(bundleDependencies, edges, packageName, "Bundle")
    }
    return {
        nodes,
        edges
    };
};
