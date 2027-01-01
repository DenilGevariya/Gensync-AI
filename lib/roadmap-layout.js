/**
 * Deterministic layered tree auto-layout for ReactFlow roadmaps.
 * Ensures nodes never overlap regardless of AI-generated x/y coordinates.
 */
export function autoLayoutRoadmap(nodes = [], edges = []) {
  if (!Array.isArray(nodes) || nodes.length === 0) return [];

  const nodeIds = new Set(nodes.map((n) => n.id));
  const incoming = new Map();
  const outgoing = new Map();

  for (const id of nodeIds) {
    incoming.set(id, []);
    outgoing.set(id, []);
  }

  for (const edge of edges || []) {
    if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) {
      outgoing.get(edge.source).push(edge.target);
      incoming.get(edge.target).push(edge.source);
    }
  }

  // Find connected root nodes (no incoming edges, prefers nodes with outgoing edges)
  const roots = nodes.filter(
    (n) => incoming.get(n.id).length === 0 && outgoing.get(n.id).length > 0
  );
  if (roots.length === 0) {
    const anyRoot = nodes.find((n) => incoming.get(n.id).length === 0);
    roots.push(anyRoot || nodes[0]);
  }

  // Assign topological BFS depth levels (cycle-safe)
  const level = new Map();
  const queue = [];
  for (const r of roots) {
    level.set(r.id, 0);
    queue.push(r.id);
  }

  while (queue.length > 0) {
    const id = queue.shift();
    const nextLvl = (level.get(id) ?? 0) + 1;
    for (const childId of outgoing.get(id) || []) {
      const existing = level.get(childId);
      if (existing === undefined || (existing < nextLvl && nextLvl <= nodes.length)) {
        level.set(childId, nextLvl);
        queue.push(childId);
      }
    }
  }

  // Assign any disconnected nodes sequentially at bottom
  let maxLevel = Math.max(0, ...Array.from(level.values()));
  for (const n of nodes) {
    if (!level.has(n.id)) {
      maxLevel += 1;
      level.set(n.id, maxLevel);
    }
  }

  // Group nodes by level
  const groups = new Map();
  for (const n of nodes) {
    const lvl = level.get(n.id) ?? 0;
    if (!groups.has(lvl)) groups.set(lvl, []);
    groups.get(lvl).push(n);
  }

  const NODE_W = 264;
  const X_GAP = 64;
  const Y_GAP = 220;
  const posMap = new Map();

  for (const [lvl, list] of groups.entries()) {
    const totalWidth = list.length * NODE_W + (list.length - 1) * X_GAP;
    const startX = -totalWidth / 2;
    list.forEach((node, idx) => {
      posMap.set(node.id, {
        x: Math.round(startX + idx * (NODE_W + X_GAP)),
        y: Math.round(lvl * Y_GAP),
      });
    });
  }

  return nodes.map((n) => ({
    ...n,
    position: posMap.get(n.id) || n.position || { x: 0, y: 0 },
  }));
}
