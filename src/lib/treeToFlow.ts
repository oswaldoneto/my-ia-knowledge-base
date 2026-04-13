import type { Node as RFNode, Edge as RFEdge } from '@xyflow/react';
import type { NodeMap } from '../types/mind';

export function buildRFNodesEdges(
  nodes: NodeMap,
  highlightedIds: Set<string>,
  selectedNodeId: string | null,
): { rfNodes: RFNode[]; rfEdges: RFEdge[] } {
  const rfNodes: RFNode[] = Object.values(nodes).map(n => ({
    id: n.id,
    type: 'mindNode',
    position: n.position,
    data: {
      title: n.title,
      hasNote: n.note.length > 0,
      hasLink: n.link !== null,
      isHighlighted: highlightedIds.has(n.id),
      isSelected: n.id === selectedNodeId,
      isRoot: n.parentId === null,
    },
  }));

  const rfEdges: RFEdge[] = [];
  for (const n of Object.values(nodes)) {
    if (n.parentId) {
      rfEdges.push({
        id: `e-${n.parentId}-${n.id}`,
        source: n.parentId,
        target: n.id,
        type: 'smoothstep',
        style: { stroke: '#475569', strokeWidth: 1.5 },
      });
    }
  }

  return { rfNodes, rfEdges };
}
