import { useState, useRef, useEffect, useCallback } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { useMindMapStore } from '../../store/useMindMapStore';

interface MindNodeData {
  title: string;
  hasNote: boolean;
  hasLink: boolean;
  isHighlighted: boolean;
  isSelected: boolean;
  isRoot: boolean;
}

export function MindMapNode({ id, data, selected }: NodeProps) {
  const d = data as unknown as MindNodeData;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(d.title);
  const inputRef = useRef<HTMLInputElement>(null);
  const renameNode = useMindMapStore(s => s.renameNode);
  const selectNode = useMindMapStore(s => s.selectNode);

  useEffect(() => {
    setDraft(d.title);
  }, [d.title]);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const commitEdit = useCallback(() => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== d.title) renameNode(id, trimmed);
    setEditing(false);
  }, [draft, d.title, id, renameNode]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commitEdit();
    if (e.key === 'Escape') { setDraft(d.title); setEditing(false); }
    e.stopPropagation();
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditing(true);
    setDraft(d.title);
  };

  const handleClick = (e: React.MouseEvent) => {
    // Don't stop propagation — React Flow needs the event for multi-selection (Shift+click)
    // Only open the sidebar when it's a plain click (no Shift)
    if (!e.shiftKey) selectNode(id);
  };

  const bgClass = d.isRoot
    ? 'bg-violet-600 text-white border-violet-500'
    : d.isSelected
    ? 'bg-blue-600 text-white border-blue-500'
    : selected
    ? 'bg-teal-600 text-white border-teal-400 ring-2 ring-teal-400/50'
    : d.isHighlighted
    ? 'bg-amber-500 text-white border-amber-400'
    : 'bg-white text-gray-800 border-gray-300 shadow-sm dark:bg-slate-800 dark:text-slate-100 dark:border-slate-600 dark:shadow-none';

  return (
    <div
      className={`relative min-w-[120px] max-w-[200px] rounded-lg border px-3 py-2 cursor-pointer shadow-md transition-all duration-150 ${bgClass}`}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!w-2 !h-2 !bg-slate-500 !border-slate-400"
      />

      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent outline-none text-sm font-medium border-b border-white/50"
          onClick={e => e.stopPropagation()}
        />
      ) : (
        <span className="text-sm font-medium leading-tight block">{d.title}</span>
      )}

      {/* Indicators */}
      {(d.hasNote || d.hasLink) && !editing && (
        <div className="flex gap-1 mt-1">
          {d.hasNote && (
            <span className="text-[10px] opacity-70">📝</span>
          )}
          {d.hasLink && (
            <span className="text-[10px] opacity-70">🔗</span>
          )}
        </div>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="!w-2 !h-2 !bg-slate-500 !border-slate-400"
      />
    </div>
  );
}
