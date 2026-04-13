import { useEffect } from 'react';
import { useMindMapStore } from './store/useMindMapStore';
import { MindMapCanvas } from './components/Canvas/MindMapCanvas';
import { Toolbar } from './components/Toolbar/Toolbar';
import { DetailPanel } from './components/Sidebar/DetailPanel';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const initStore = useMindMapStore(s => s.initStore);
  const isLoading = useMindMapStore(s => s.isLoading);
  const { theme, toggle } = useTheme();

  useEffect(() => {
    initStore();
  }, [initStore]);

  return (
    <div className="flex flex-col w-full h-full bg-gray-50 text-gray-900 dark:bg-slate-950 dark:text-slate-100">
      <Toolbar theme={theme} onToggleTheme={toggle} />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex-1 overflow-hidden relative">
          {isLoading ? (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-gray-500 dark:text-slate-400">Loading mind map...</span>
              </div>
            </div>
          ) : (
            <MindMapCanvas theme={theme} />
          )}
        </div>
        <DetailPanel />
      </div>
    </div>
  );
}
