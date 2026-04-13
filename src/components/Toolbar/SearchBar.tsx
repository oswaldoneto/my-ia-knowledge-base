import { useMindMapStore } from '../../store/useMindMapStore';

export function SearchBar() {
  const searchQuery = useMindMapStore(s => s.searchQuery);
  const setSearchQuery = useMindMapStore(s => s.setSearchQuery);
  const highlightedIds = useMindMapStore(s => s.highlightedIds);

  return (
    <div className="relative flex items-center">
      <svg
        className="absolute left-3 w-4 h-4 text-gray-400 dark:text-slate-400 pointer-events-none"
        fill="none" stroke="currentColor" viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input
        type="text"
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        placeholder="Search nodes..."
        className="bg-gray-100 border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-blue-500 w-52 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-200 dark:placeholder-slate-500"
      />
      {searchQuery && (
        <span className="absolute right-3 text-xs text-gray-400 dark:text-slate-400">
          {highlightedIds.size}
        </span>
      )}
    </div>
  );
}
