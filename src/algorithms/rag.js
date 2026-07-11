export function detectDeadlock(processCount, resourceCount, edges) {
  // edges: [{ from: string, type: 'request'|'allocation', to: string }]
  // Build adjacency list for cycle detection
  const graph = {}; // node -> list of neighbors
  const allNodes = new Set();

  for (let i = 0; i < processCount; i++) {
    const name = `P${i}`;
    allNodes.add(name);
    graph[name] = [];
  }
  for (let j = 0; j < resourceCount; j++) {
    const name = `R${j}`;
    allNodes.add(name);
    graph[name] = [];
  }

  const resourceHolders = {}; // Rj -> [Pi, Pi, ...] (processes holding this resource)
  const processRequests = {}; // Pi -> [Rj, Rj, ...] (resources this process requests)
  const resourceInstances = {};
  for (let j = 0; j < resourceCount; j++) {
    resourceInstances[`R${j}`] = 1; // default 1 instance
    resourceHolders[`R${j}`] = [];
  }
  for (let i = 0; i < processCount; i++) {
    processRequests[`P${i}`] = [];
  }
  const allocationCount = {}; // Rj -> { Pi -> count }

  for (const edge of edges) {
    if (edge.type === 'request') {
      graph[edge.from] = graph[edge.from] || [];
      graph[edge.from].push(edge.to);
      processRequests[edge.from] = processRequests[edge.from] || [];
      processRequests[edge.from].push(edge.to);
    } else if (edge.type === 'allocation') {
      graph[edge.from] = graph[edge.from] || [];
      graph[edge.from].push(edge.to);
      resourceHolders[edge.from] = resourceHolders[edge.from] || [];
      resourceHolders[edge.from].push(edge.to);
      const key = `${edge.from}:${edge.to}`;
      allocationCount[key] = (allocationCount[key] || 0) + 1;
    }
  }

  // Cycle detection using DFS
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = {};
  const parent = {};
  const deadlocked = new Set();
  const cyclePath = [];
  let foundCycle = false;

  for (const node of allNodes) {
    color[node] = WHITE;
    parent[node] = null;
  }

  function dfs(node, path) {
    color[node] = GRAY;
    path.push(node);
    for (const neighbor of (graph[node] || [])) {
      if (color[neighbor] === GRAY) {
        // Found cycle — extract it
        const cycleStart = path.indexOf(neighbor);
        const cycle = path.slice(cycleStart);
        cycle.push(neighbor);
        cyclePath.push(...cycle);
        cycle.forEach(n => deadlocked.add(n));
        foundCycle = true;
        return true;
      }
      if (color[neighbor] === WHITE) {
        if (dfs(neighbor, path)) return true;
      }
    }
    path.pop();
    color[node] = BLACK;
    return false;
  }

  for (const node of allNodes) {
    if (color[node] === WHITE) {
      dfs(node, []);
    }
  }

  const deadlockedProcesses = [...deadlocked].filter(n => n.startsWith('P')).sort();
  const deadlockedResources = [...deadlocked].filter(n => n.startsWith('R')).sort();

  // Build process state info
  const processStates = [];
  for (let i = 0; i < processCount; i++) {
    const name = `P${i}`;
    const allocated = Object.entries(resourceHolders)
      .filter(([res, holders]) => holders.includes(name))
      .map(([res]) => res);
    const waiting = processRequests[name] || [];
    const isDeadlocked = deadlockedProcesses.includes(name);
    const isRunning = !isDeadlocked && allocated.length > 0;
    processStates.push({
      name,
      allocated,
      waiting,
      status: isDeadlocked ? 'deadlocked' : isRunning ? 'running' : 'idle',
    });
  }

  return {
    deadlocked: foundCycle,
    deadlockedProcesses,
    deadlockedResources,
    cyclePath: [...new Set(cyclePath)],
    processStates,
    graph,
  };
}
