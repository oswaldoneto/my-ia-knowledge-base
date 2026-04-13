import type { IStorageAdapter } from './StorageAdapter';
import type { NodeMap } from '../types/mind';

const KEY = 'mindmap_v1';

export const LocalStorageAdapter: IStorageAdapter = {
  async load(): Promise<NodeMap | null> {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as NodeMap) : null;
    } catch {
      return null;
    }
  },

  async save(nodes: NodeMap): Promise<void> {
    localStorage.setItem(KEY, JSON.stringify(nodes));
  },

  async clear(): Promise<void> {
    localStorage.removeItem(KEY);
  },
};
