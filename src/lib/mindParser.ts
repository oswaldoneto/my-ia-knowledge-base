import { unzipSync, strFromU8 } from 'fflate';
import type { RawMindMap, RawMindNode, NodeMap } from '../types/mind';

function flattenTree(raw: RawMindNode, parentId: string | null, acc: NodeMap): void {
  const id = String(raw.id);
  acc[id] = {
    id,
    title: raw.title ?? 'Untitled',
    note: raw.note ?? '',
    link: raw.link ?? null,
    parentId,
    children: raw.children?.map(c => String(c.id)) ?? [],
    position: { x: 0, y: 0 },
  };
  raw.children?.forEach(child => flattenTree(child, id, acc));
}

export async function parseMindFile(file: File): Promise<{ nodes: NodeMap; rootId: string }> {
  const buffer = await file.arrayBuffer();
  const unzipped = unzipSync(new Uint8Array(buffer));
  const mapJson = unzipped['map.json'];
  if (!mapJson) throw new Error('map.json not found in .mind archive');
  const raw = JSON.parse(strFromU8(mapJson)) as RawMindMap;
  const acc: NodeMap = {};
  flattenTree(raw.root, null, acc);
  return { nodes: acc, rootId: String(raw.root.id) };
}

export async function parseMindUrl(url: string): Promise<{ nodes: NodeMap; rootId: string }> {
  const response = await fetch(url);
  const blob = await response.blob();
  const file = new File([blob], 'ia-map.mind');
  return parseMindFile(file);
}
