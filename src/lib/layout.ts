import dagre from '@dagrejs/dagre';
import type { NodeMap, MindNode } from '../types/mind';

export const NODE_WIDTH = 220;
export const NODE_HEIGHT = 56;

// Padding added around each node before checking overlap
const PADDING_X = 20;
const PADDING_Y = 16;

// ─── Overlap removal ─────────────────────────────────────────────────────────
// Iterative force-based algorithm: for each pair of nodes that overlap,
// push them apart by the minimum translation vector. Runs in O(n²) per
// iteration — fast enough for maps up to ~500 nodes.

interface Rect {
  id: string;
  x: number; // top-left
  y: number;
  w: number;
  h: number;
}

// pinnedId: this node stays fixed; all others move around it
export function resolveCollisions(nodes: NodeMap, pinnedId?: string): NodeMap {
  const nodeList = Object.values(nodes);
  const resolved = removeOverlaps(nodeList, pinnedId, 12);
  const result: NodeMap = {};
  for (const n of nodeList) {
    const pos = resolved.get(n.id);
    result[n.id] = pos ? { ...n, position: pos } : n;
  }
  return result;
}

function removeOverlaps(nodes: MindNode[], pinnedId?: string, iterations = 8): Map<string, { x: number; y: number }> {
  const rects: Rect[] = nodes.map(n => ({
    id: n.id,
    x: n.position.x,
    y: n.position.y,
    w: NODE_WIDTH + PADDING_X,
    h: NODE_HEIGHT + PADDING_Y,
  }));

  for (let iter = 0; iter < iterations; iter++) {
    let anyOverlap = false;

    for (let i = 0; i < rects.length; i++) {
      for (let j = i + 1; j < rects.length; j++) {
        const a = rects[i];
        const b = rects[j];

        // AABB overlap check
        const overlapX = (a.x + a.w) - b.x;
        const overlapXr = (b.x + b.w) - a.x;
        const overlapY = (a.y + a.h) - b.y;
        const overlapYr = (b.y + b.h) - a.y;

        if (overlapX <= 0 || overlapXr <= 0 || overlapY <= 0 || overlapYr <= 0) continue;

        anyOverlap = true;

        // Resolve along the axis of minimum penetration.
        // If one node is pinned, only the other moves (full delta, not half).
        const minX = Math.min(overlapX, overlapXr);
        const minY = Math.min(overlapY, overlapYr);

        const aPinned = a.id === pinnedId;
        const bPinned = b.id === pinnedId;
        const aShare = aPinned ? 0 : bPinned ? 1 : 0.5;
        const bShare = bPinned ? 0 : aPinned ? 1 : 0.5;

        if (minX < minY) {
          if (overlapX < overlapXr) {
            a.x -= minX * aShare;
            b.x += minX * bShare;
          } else {
            a.x += minX * aShare;
            b.x -= minX * bShare;
          }
        } else {
          if (overlapY < overlapYr) {
            a.y -= minY * aShare;
            b.y += minY * bShare;
          } else {
            a.y += minY * aShare;
            b.y -= minY * bShare;
          }
        }
      }
    }

    if (!anyOverlap) break;
  }

  const result = new Map<string, { x: number; y: number }>();
  for (const r of rects) result.set(r.id, { x: r.x, y: r.y });
  return result;
}

// ─── Main layout function ─────────────────────────────────────────────────────

export function applyDagreLayout(nodes: NodeMap): NodeMap {
  const g = new dagre.graphlib.Graph();
  g.setGraph({
    rankdir: 'LR',
    ranksep: 120,   // horizontal gap between levels
    nodesep: 40,    // vertical gap between siblings
    marginx: 40,
    marginy: 40,
  });
  g.setDefaultEdgeLabel(() => ({}));

  for (const n of Object.values(nodes)) {
    g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const n of Object.values(nodes)) {
    if (n.parentId) g.setEdge(n.parentId, n.id);
  }

  dagre.layout(g);

  // Apply dagre positions
  const afterDagre: NodeMap = {};
  for (const n of Object.values(nodes)) {
    const pos = g.node(n.id);
    afterDagre[n.id] = {
      ...n,
      position: {
        x: pos ? pos.x - NODE_WIDTH / 2 : n.position.x,
        y: pos ? pos.y - NODE_HEIGHT / 2 : n.position.y,
      },
    };
  }

  // Run overlap removal pass on top of dagre result
  const nodeList = Object.values(afterDagre);
  const resolved = removeOverlaps(nodeList);

  const final: NodeMap = {};
  for (const n of nodeList) {
    const pos = resolved.get(n.id);
    final[n.id] = pos ? { ...n, position: pos } : n;
  }

  return final;
}
