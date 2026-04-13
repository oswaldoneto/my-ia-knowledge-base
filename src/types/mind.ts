// Raw shape from map.json inside .mind file
export interface RawMindNode {
  id: number;
  title: string;
  note: string | null;
  link: string | null;
  children?: RawMindNode[];
}

export interface RawMindMap {
  map_version: string;
  root: RawMindNode;
}

// Normalised flat node used throughout the app
export interface MindNode {
  id: string;
  title: string;
  note: string;
  link: string | null;
  parentId: string | null;
  children: string[]; // ordered child IDs
  position: { x: number; y: number };
}

export interface NodeMap {
  [id: string]: MindNode;
}
