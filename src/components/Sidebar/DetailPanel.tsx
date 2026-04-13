import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useMindMapStore } from '../../store/useMindMapStore';

type Tab = 'preview' | 'edit';

export function DetailPanel() {
  const selectedNodeId = useMindMapStore(s => s.selectedNodeId);
  const sidebarOpen = useMindMapStore(s => s.sidebarOpen);
  const setSidebarOpen = useMindMapStore(s => s.setSidebarOpen);
  const selectedNode = useMindMapStore(s => s.selectedNode)();
  const updateNodeNote = useMindMapStore(s => s.updateNodeNote);
  const updateNodeLink = useMindMapStore(s => s.updateNodeLink);
  const renameNode = useMindMapStore(s => s.renameNode);
  const addChildNode = useMindMapStore(s => s.addChildNode);
  const deleteNode = useMindMapStore(s => s.deleteNode);

  const [tab, setTab] = useState<Tab>('edit');
  const [noteDraft, setNoteDraft] = useState('');
  const [linkDraft, setLinkDraft] = useState('');
  const [titleDraft, setTitleDraft] = useState('');

  useEffect(() => {
    if (selectedNode) {
      setNoteDraft(selectedNode.note);
      setLinkDraft(selectedNode.link ?? '');
      setTitleDraft(selectedNode.title);
    }
  }, [selectedNodeId, selectedNode]);

  if (!sidebarOpen || !selectedNode) return null;

  const handleNoteBlur = () => {
    if (noteDraft !== selectedNode.note) {
      updateNodeNote(selectedNode.id, noteDraft);
    }
  };

  const handleLinkBlur = () => {
    const trimmed = linkDraft.trim();
    const value = trimmed || null;
    if (value !== selectedNode.link) {
      updateNodeLink(selectedNode.id, value);
    }
  };

  const handleTitleBlur = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== selectedNode.title) {
      renameNode(selectedNode.id, trimmed);
    }
  };

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
  };

  const handleDelete = () => {
    if (confirm('Delete this node and all its children?')) {
      deleteNode(selectedNode.id);
    }
  };

  const inputCls = 'w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-blue-500 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200';
  const labelCls = 'block text-xs font-medium text-gray-500 mb-1 dark:text-slate-400';

  return (
    <div className="w-80 flex-shrink-0 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden dark:bg-slate-900 dark:border-slate-700">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-slate-700">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider dark:text-slate-400">Node Details</span>
        <button
          onClick={() => setSidebarOpen(false)}
          className="text-gray-400 hover:text-gray-600 transition-colors dark:text-slate-500 dark:hover:text-slate-300"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* Title */}
        <div>
          <label className={labelCls}>Title</label>
          <input
            value={titleDraft}
            onChange={e => setTitleDraft(e.target.value)}
            onBlur={handleTitleBlur}
            onKeyDown={handleTitleKeyDown}
            className={inputCls}
          />
        </div>

        {/* Link */}
        <div>
          <label className={labelCls}>Link</label>
          <div className="flex gap-2">
            <input
              value={linkDraft}
              onChange={e => setLinkDraft(e.target.value)}
              onBlur={handleLinkBlur}
              placeholder="https://..."
              className={`${inputCls} flex-1 placeholder-gray-300 dark:placeholder-slate-500`}
            />
            {selectedNode.link && (
              <a
                href={selectedNode.link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-9 h-9 bg-white border border-gray-300 rounded-lg text-blue-500 hover:text-blue-600 hover:border-blue-400 transition-colors flex-shrink-0 dark:bg-slate-800 dark:border-slate-600 dark:text-blue-400 dark:hover:text-blue-300 dark:hover:border-blue-500"
                title="Open link"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* Notes */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-1">
            <label className={labelCls}>Notes (Markdown)</label>
            <div className="flex gap-1">
              <button
                onClick={() => setTab('edit')}
                className={`text-xs px-2 py-0.5 rounded transition-colors ${tab === 'edit' ? 'bg-gray-200 text-gray-800 dark:bg-slate-700 dark:text-slate-200' : 'text-gray-400 hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
              >
                Edit
              </button>
              <button
                onClick={() => setTab('preview')}
                className={`text-xs px-2 py-0.5 rounded transition-colors ${tab === 'preview' ? 'bg-gray-200 text-gray-800 dark:bg-slate-700 dark:text-slate-200' : 'text-gray-400 hover:text-gray-600 dark:text-slate-500 dark:hover:text-slate-300'}`}
              >
                Preview
              </button>
            </div>
          </div>

          {tab === 'edit' ? (
            <textarea
              value={noteDraft}
              onChange={e => setNoteDraft(e.target.value)}
              onBlur={handleNoteBlur}
              placeholder="Add notes in Markdown..."
              className="flex-1 min-h-[200px] w-full bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 placeholder-gray-300 focus:outline-none focus:border-blue-500 resize-none font-mono leading-relaxed dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200 dark:placeholder-slate-500"
            />
          ) : (
            <div className="flex-1 min-h-[200px] overflow-y-auto bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 prose dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
              {noteDraft ? (
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {noteDraft}
                </ReactMarkdown>
              ) : (
                <span className="text-gray-300 italic dark:text-slate-600">No notes yet.</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer actions */}
      <div className="px-4 py-3 border-t border-gray-200 flex gap-2 dark:border-slate-700">
        <button
          onClick={() => addChildNode(selectedNode.id)}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs bg-blue-600 text-white hover:bg-blue-500 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add child
        </button>
        <button
          onClick={handleDelete}
          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs bg-red-50 text-red-500 hover:bg-red-100 border border-red-200 transition-colors dark:bg-red-900/40 dark:text-red-400 dark:hover:bg-red-900/60 dark:border-red-800/50"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Delete
        </button>
      </div>
    </div>
  );
}
