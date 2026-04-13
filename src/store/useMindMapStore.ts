import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { Node as RFNode, Edge as RFEdge } from '@xyflow/react';
import type { NodeMap, MindNode } from '../types/mind';
import { applyDagreLayout, resolveCollisions } from '../lib/layout';
import { buildRFNodesEdges } from '../lib/treeToFlow';
import { parseMindFile, parseMindUrl } from '../lib/mindParser';
import { storageAdapter } from '../storage';
import { generateId } from '../lib/idgen';

interface MindMapState {
  // Core data
  nodes: NodeMap;
  rootId: string | null;

  // React Flow derived state
  rfNodes: RFNode[];
  rfEdges: RFEdge[];

  // UI state
  selectedNodeId: string | null;
  searchQuery: string;
  highlightedIds: Set<string>;
  sidebarOpen: boolean;
  isLoading: boolean;

  // Derived helpers
  selectedNode: () => MindNode | null;

  // Actions
  initStore: () => Promise<void>;
  importFromFile: (file: File) => Promise<void>;
  resetToDefault: () => Promise<void>;
  selectNode: (id: string | null) => void;
  addChildNode: (parentId: string) => void;
  addSiblingNode: (siblingId: string) => void;
  deleteNode: (id: string) => void;
  renameNode: (id: string, title: string) => void;
  updateNodeNote: (id: string, note: string) => void;
  updateNodeLink: (id: string, link: string | null) => void;
  updateNodePosition: (id: string, pos: { x: number; y: number }) => void;
  updateNodesPositions: (updates: Record<string, { x: number; y: number }>) => void;
  setSearchQuery: (q: string) => void;
  setSidebarOpen: (open: boolean) => void;
  runLayout: () => void;
}

// Save to storage with debounce
let saveTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleSave(nodes: NodeMap) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => storageAdapter.save(nodes), 500);
}

// Collect all descendant IDs (for deletion)
function collectDescendants(nodes: NodeMap, id: string): string[] {
  const result: string[] = [];
  const queue = [id];
  while (queue.length) {
    const curr = queue.shift()!;
    result.push(curr);
    const node = nodes[curr];
    if (node) queue.push(...node.children);
  }
  return result;
}

// Compute highlighted IDs from search query
function computeHighlights(nodes: NodeMap, query: string): Set<string> {
  if (!query.trim()) return new Set();
  const q = query.toLowerCase();
  const result = new Set<string>();
  for (const n of Object.values(nodes)) {
    if (n.title.toLowerCase().includes(q) || n.note.toLowerCase().includes(q)) {
      result.add(n.id);
    }
  }
  return result;
}

// Rebuild RF arrays from current state (called after every mutation)
function refresh(
  nodes: NodeMap,
  highlightedIds: Set<string>,
  selectedNodeId: string | null,
) {
  return buildRFNodesEdges(nodes, highlightedIds, selectedNodeId);
}

export const useMindMapStore = create<MindMapState>()(
  devtools(
    (set, get) => ({
      nodes: {},
      rootId: null,
      rfNodes: [],
      rfEdges: [],
      selectedNodeId: null,
      searchQuery: '',
      highlightedIds: new Set(),
      sidebarOpen: false,
      isLoading: true,

      selectedNode: () => {
        const { nodes, selectedNodeId } = get();
        return selectedNodeId ? (nodes[selectedNodeId] ?? null) : null;
      },

      initStore: async () => {
        set({ isLoading: true });
        try {
          const saved = await storageAdapter.load();
          if (saved && Object.keys(saved).length > 0) {
            const rootId = Object.values(saved).find(n => n.parentId === null)?.id ?? null;
            const { rfNodes, rfEdges } = refresh(saved, new Set(), null);
            set({ nodes: saved, rootId, rfNodes, rfEdges, isLoading: false });
          } else {
            const { nodes, rootId } = await parseMindUrl('/ia-map.mind');
            const laid = applyDagreLayout(nodes);
            await storageAdapter.save(laid);
            const { rfNodes, rfEdges } = refresh(laid, new Set(), null);
            set({ nodes: laid, rootId, rfNodes, rfEdges, isLoading: false });
          }
        } catch (err) {
          console.error('Failed to init store', err);
          set({ isLoading: false });
        }
      },

      importFromFile: async (file: File) => {
        set({ isLoading: true });
        try {
          await storageAdapter.clear();
          const { nodes, rootId } = await parseMindFile(file);
          const laid = applyDagreLayout(nodes);
          await storageAdapter.save(laid);
          const { rfNodes, rfEdges } = refresh(laid, new Set(), null);
          set({
            nodes: laid,
            rootId,
            rfNodes,
            rfEdges,
            selectedNodeId: null,
            searchQuery: '',
            highlightedIds: new Set(),
            sidebarOpen: false,
            isLoading: false,
          });
        } catch (err) {
          console.error('Import failed', err);
          set({ isLoading: false });
        }
      },

      resetToDefault: async () => {
        set({ isLoading: true });
        await storageAdapter.clear();
        await get().initStore();
      },

      selectNode: (id) => {
        const { nodes, highlightedIds } = get();
        const { rfNodes, rfEdges } = refresh(nodes, highlightedIds, id);
        set({ selectedNodeId: id, rfNodes, rfEdges, sidebarOpen: id !== null });
      },

      addChildNode: (parentId) => {
        const state = get();
        const parent = state.nodes[parentId];
        if (!parent) return;
        const id = generateId();
        const newNode: MindNode = {
          id,
          title: 'New node',
          note: '',
          link: null,
          parentId,
          children: [],
          position: { x: parent.position.x + 250, y: parent.position.y },
        };
        const updatedParent = { ...parent, children: [...parent.children, id] };
        const nodes = { ...state.nodes, [id]: newNode, [parentId]: updatedParent };
        const laid = applyDagreLayout(nodes);
        scheduleSave(laid);
        const { rfNodes, rfEdges } = refresh(laid, state.highlightedIds, id);
        set({ nodes: laid, rfNodes, rfEdges, selectedNodeId: id, sidebarOpen: true });
      },

      addSiblingNode: (siblingId) => {
        const state = get();
        const sibling = state.nodes[siblingId];
        if (!sibling || sibling.parentId === null) return;
        get().addChildNode(sibling.parentId);
      },

      deleteNode: (id) => {
        const state = get();
        const node = state.nodes[id];
        if (!node) return;
        const toDelete = new Set(collectDescendants(state.nodes, id));
        const nodes = { ...state.nodes };
        for (const delId of toDelete) delete nodes[delId];
        if (node.parentId && nodes[node.parentId]) {
          nodes[node.parentId] = {
            ...nodes[node.parentId],
            children: nodes[node.parentId].children.filter(c => c !== id),
          };
        }
        scheduleSave(nodes);
        const selectedNodeId = state.selectedNodeId && toDelete.has(state.selectedNodeId)
          ? null : state.selectedNodeId;
        const { rfNodes, rfEdges } = refresh(nodes, state.highlightedIds, selectedNodeId);
        set({ nodes, rfNodes, rfEdges, selectedNodeId, sidebarOpen: selectedNodeId !== null });
      },

      renameNode: (id, title) => {
        const state = get();
        if (!state.nodes[id]) return;
        const nodes = { ...state.nodes, [id]: { ...state.nodes[id], title } };
        scheduleSave(nodes);
        const highlighted = computeHighlights(nodes, state.searchQuery);
        const { rfNodes, rfEdges } = refresh(nodes, highlighted, state.selectedNodeId);
        set({ nodes, rfNodes, rfEdges, highlightedIds: highlighted });
      },

      updateNodeNote: (id, note) => {
        const state = get();
        if (!state.nodes[id]) return;
        const nodes = { ...state.nodes, [id]: { ...state.nodes[id], note } };
        scheduleSave(nodes);
        const { rfNodes, rfEdges } = refresh(nodes, state.highlightedIds, state.selectedNodeId);
        set({ nodes, rfNodes, rfEdges });
      },

      updateNodeLink: (id, link) => {
        const state = get();
        if (!state.nodes[id]) return;
        const nodes = { ...state.nodes, [id]: { ...state.nodes[id], link } };
        scheduleSave(nodes);
        const { rfNodes, rfEdges } = refresh(nodes, state.highlightedIds, state.selectedNodeId);
        set({ nodes, rfNodes, rfEdges });
      },

      updateNodePosition: (id, pos) => {
        const state = get();
        if (!state.nodes[id]) return;
        const withNewPos = { ...state.nodes, [id]: { ...state.nodes[id], position: pos } };
        const nodes = resolveCollisions(withNewPos, id);
        scheduleSave(nodes);
        const { rfNodes, rfEdges } = refresh(nodes, state.highlightedIds, state.selectedNodeId);
        set({ nodes, rfNodes, rfEdges });
      },

      updateNodesPositions: (updates) => {
        const state = get();
        // Apply all new positions at once
        let merged = { ...state.nodes };
        for (const [id, pos] of Object.entries(updates)) {
          if (merged[id]) merged[id] = { ...merged[id], position: pos };
        }
        // Resolve collisions without pinning any specific node
        const nodes = resolveCollisions(merged);
        scheduleSave(nodes);
        const { rfNodes, rfEdges } = refresh(nodes, state.highlightedIds, state.selectedNodeId);
        set({ nodes, rfNodes, rfEdges });
      },

      setSearchQuery: (q) => {
        const { nodes, selectedNodeId } = get();
        const highlightedIds = computeHighlights(nodes, q);
        const { rfNodes, rfEdges } = refresh(nodes, highlightedIds, selectedNodeId);
        set({ searchQuery: q, highlightedIds, rfNodes, rfEdges });
      },

      setSidebarOpen: (open) => {
        set({ sidebarOpen: open });
        if (!open) set({ selectedNodeId: null });
      },

      runLayout: () => {
        const state = get();
        const laid = applyDagreLayout(state.nodes);
        scheduleSave(laid);
        const { rfNodes, rfEdges } = refresh(laid, state.highlightedIds, state.selectedNodeId);
        set({ nodes: laid, rfNodes, rfEdges });
      },
    }),
    { name: 'MindMapStore' },
  ),
);
