import { useCallback, useMemo, useState, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  applyNodeChanges,
  type Node as RFNode,
  type NodeChange,
  type EdgeChange,
} from '@xyflow/react';
import { useMindMapStore } from '../../store/useMindMapStore';
import { MindMapNode } from './MindMapNode';
import type { Theme } from '../../hooks/useTheme';

const nodeTypes = { mindNode: MindMapNode };

interface MindMapCanvasProps {
  theme: Theme;
}

export function MindMapCanvas({ theme }: MindMapCanvasProps) {
  const storeNodes = useMindMapStore(s => s.rfNodes);
  const rfEdges = useMindMapStore(s => s.rfEdges);
  const updateNodePosition = useMindMapStore(s => s.updateNodePosition);
  const updateNodesPositions = useMindMapStore(s => s.updateNodesPositions);
  const selectNode = useMindMapStore(s => s.selectNode);
  const selectedNodeId = useMindMapStore(s => s.selectedNodeId);

  const isDark = theme === 'dark';

  // Local nodes for smooth drag — synced from store, updated live during drag
  const [localNodes, setLocalNodes] = useState<RFNode[]>(storeNodes);

  useEffect(() => {
    setLocalNodes(storeNodes);
  }, [storeNodes]);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      // Apply all changes locally for smooth visual feedback
      setLocalNodes(prev => applyNodeChanges(changes, prev));

      // On drag end, collect all nodes that finished dragging and batch-update the store
      const finished: Record<string, { x: number; y: number }> = {};
      for (const change of changes) {
        if (change.type === 'position' && change.dragging === false && change.position) {
          finished[change.id] = change.position;
        }
      }

      const ids = Object.keys(finished);
      if (ids.length === 0) return;

      if (ids.length === 1) {
        updateNodePosition(ids[0], finished[ids[0]]);
      } else {
        updateNodesPositions(finished);
      }
    },
    [updateNodePosition, updateNodesPositions],
  );

  const onEdgesChange = useCallback((_changes: EdgeChange[]) => {}, []);

  const onPaneClick = useCallback(() => {
    if (selectedNodeId) selectNode(null);
  }, [selectedNodeId, selectNode]);

  const miniMapNodeColor = useCallback((node: { data?: unknown }) => {
    const d = node.data as { isRoot?: boolean; isSelected?: boolean; isHighlighted?: boolean } | undefined;
    if (d?.isRoot) return '#7c3aed';
    if (d?.isSelected) return '#2563eb';
    if (d?.isHighlighted) return '#f59e0b';
    return isDark ? '#334155' : '#94a3b8';
  }, [isDark]);

  const defaultEdgeOptions = useMemo(() => ({
    style: { stroke: isDark ? '#475569' : '#94a3b8', strokeWidth: 1.5 },
    type: 'smoothstep',
  }), [isDark]);

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={localNodes}
        edges={rfEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onPaneClick={onPaneClick}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2.5}
        // Multi-selection: Shift+click or drag on the canvas
        selectionOnDrag
        selectionKeyCode="Shift"
        multiSelectionKeyCode="Shift"
        proOptions={{ hideAttribution: true }}
        style={{ background: isDark ? '#020617' : '#f8fafc' }}
      >
        <Background
          color={isDark ? '#1e293b' : '#cbd5e1'}
          gap={20}
          size={1}
        />
        <Controls
          className={isDark
            ? '!bg-slate-800 !border-slate-700 !shadow-lg'
            : '!bg-white !border-gray-200 !shadow-md'}
        />
        <MiniMap
          nodeColor={miniMapNodeColor}
          className={isDark
            ? '!bg-slate-900 !border-slate-700'
            : '!bg-white !border-gray-200'}
          maskColor={isDark ? 'rgba(0,0,0,0.4)' : 'rgba(148,163,184,0.2)'}
        />
      </ReactFlow>
    </div>
  );
}
