import { useRef } from 'react';
import { useMindMapStore } from '../../store/useMindMapStore';
import { SearchBar } from './SearchBar';
import type { Theme } from '../../hooks/useTheme';

interface ToolbarProps {
  theme: Theme;
  onToggleTheme: () => void;
}

export function Toolbar({ theme, onToggleTheme }: ToolbarProps) {
  const selectedNodeId = useMindMapStore(s => s.selectedNodeId);
  const addChildNode = useMindMapStore(s => s.addChildNode);
  const addSiblingNode = useMindMapStore(s => s.addSiblingNode);
  const deleteNode = useMindMapStore(s => s.deleteNode);
  const runLayout = useMindMapStore(s => s.runLayout);
  const importFromFile = useMindMapStore(s => s.importFromFile);
  const resetToDefault = useMindMapStore(s => s.resetToDefault);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) importFromFile(file);
    e.target.value = '';
  };

  const handleDelete = () => {
    if (!selectedNodeId) return;
    if (confirm('Delete this node and all its children?')) {
      deleteNode(selectedNodeId);
    }
  };

  const btn = 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';
  const divider = 'w-px h-5 bg-gray-200 dark:bg-slate-700';

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-white border-b border-gray-200 select-none dark:bg-slate-900 dark:border-slate-700">
      {/* Logo */}
      <div className="flex items-center gap-2 mr-3">
        <div className="w-7 h-7 bg-violet-600 rounded-lg flex items-center justify-center text-xs font-bold text-white">
          IA
        </div>
        <span className="text-sm font-semibold text-gray-800 dark:text-slate-200">Knowledge Map</span>
      </div>

      <div className={divider} />

      {/* Node actions */}
      <button
        onClick={() => selectedNodeId && addChildNode(selectedNodeId)}
        disabled={!selectedNodeId}
        title="Add child node (select a node first)"
        className={btn}
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add child
      </button>

      <button
        onClick={() => selectedNodeId && addSiblingNode(selectedNodeId)}
        disabled={!selectedNodeId}
        title="Add sibling node"
        className={btn}
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add sibling
      </button>

      <button
        onClick={handleDelete}
        disabled={!selectedNodeId}
        title="Delete selected node and children"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-gray-100 text-red-500 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors dark:bg-slate-800 dark:text-red-400 dark:hover:bg-red-900/40"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
        Delete
      </button>

      <div className={divider} />

      {/* Layout */}
      <button
        onClick={runLayout}
        title="Re-apply auto layout"
        className={btn}
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h7" />
        </svg>
        Layout
      </button>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Search */}
      <SearchBar />

      <div className={divider} />

      {/* Theme toggle */}
      <button
        onClick={onToggleTheme}
        title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        className={btn}
      >
        {theme === 'dark' ? (
          /* Sun icon — click to go light */
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707M17.657 17.657l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
          </svg>
        ) : (
          /* Moon icon — click to go dark */
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
          </svg>
        )}
      </button>

      <div className={divider} />

      {/* Import */}
      <button
        onClick={() => fileInputRef.current?.click()}
        title="Import .mind file"
        className={btn}
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
        </svg>
        Import .mind
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".mind"
        onChange={handleImport}
        className="hidden"
      />

      <button
        onClick={() => { if (confirm('Reset to default map? All edits will be lost.')) resetToDefault(); }}
        title="Reset to default"
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm bg-gray-100 text-gray-500 hover:bg-gray-200 transition-colors dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700"
      >
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
        Reset
      </button>
    </div>
  );
}
