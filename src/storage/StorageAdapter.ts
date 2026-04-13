import type { NodeMap } from '../types/mind';

export interface IStorageAdapter {
  load(): Promise<NodeMap | null>;
  save(nodes: NodeMap): Promise<void>;
  clear(): Promise<void>;
}
