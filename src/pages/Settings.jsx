import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { applyThemeToDocument, getSavedThemeId, setSavedThemeId } from '../lib/theme';

export default function Settings() {
  const navigate = useNavigate();
  const [open, setOpen] = useState({ data: false, workspace: false, theme: false });
  const [dataMessage, setDataMessage] = useState('');
  const [savedTheme, setSavedTheme] = useState(() => getSavedThemeId());
  const [selectedTheme, setSelectedTheme] = useState(() => getSavedThemeId());

  const Card = ({ id, title, rightAction, children }) => {
    const isOpen = Boolean(open[id]);
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setOpen((prev) => ({ ...prev, [id]: !prev[id] }))}
          className="w-full flex items-center justify-between gap-4 px-5 py-4 hover:bg-slate-900/60 transition-colors"
          aria-expanded={isOpen}
        >
          <div className="text-left">
            <div className="text-sm font-bold uppercase tracking-widest text-slate-200">{title}</div>
          </div>
          <div className="flex items-center gap-3">
            {rightAction ? <div onClick={(e) => e.stopPropagation()}>{rightAction}</div> : null}
            <svg
              viewBox="0 0 24 24"
              className={`w-5 h-5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </button>

        {isOpen ? <div className="px-5 pb-5 pt-1 text-sm text-slate-300">{children}</div> : null}
      </div>
    );
  };

  const handleClearCachedData = () => {
    const ok = window.confirm(
      'Clear cached data?\n\nThis deletes saved block workspaces and progress indicators stored in your browser. Uploaded databases will not be deleted.',
    );
    if (!ok) return;

    try {
      const toRemove = [];
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (!k) continue;
        if (k.startsWith('sqleazy:blockly:')) toRemove.push(k);
        if (k === 'sqleazy:practiceProgress:v1') toRemove.push(k);
        if (k === 'sqleazy:sandbox-queries') toRemove.push(k);
      }
      for (const k of toRemove) window.localStorage.removeItem(k);
      setDataMessage(`Cleared ${toRemove.length} cached item(s).`);
      window.setTimeout(() => setDataMessage(''), 2500);
    } catch (e) {
      setDataMessage(e?.message ?? 'Failed to clear cache.');
      window.setTimeout(() => setDataMessage(''), 3500);
    }
  };

  const handleSaveTheme = () => {
    const next = setSavedThemeId(selectedTheme);
    applyThemeToDocument(next);
    setSavedTheme(next);
  };

  // If the theme is changed elsewhere (another tab), keep this page in sync.
  // The actual app theme is applied globally from `main.jsx`/`App.jsx`.
  useEffect(() => {
    const onStorage = (e) => {
      if (e?.key !== 'sqleazy:theme:v1') return;
      const next = getSavedThemeId();
      setSavedTheme(next);
      setSelectedTheme(next);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden font-mono bg-slate-950 text-slate-100">
      <Header breadcrumbs={[{ label: 'home', to: '/' }, { label: 'settings' }]} />
      <main className="flex-1 p-6 overflow-auto">
        <div className="w-full space-y-6">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-slate-100">Settings</h2>
            <p className="text-slate-400 text-sm">App preferences and storage controls.</p>
          </div>

          <div className="space-y-4">
            <Card id="data" title="Data">
              <div className="mt-0 flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={handleClearCachedData}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg shadow-sm shadow-black/30 transition-colors"
                >
                  Clear Cache
                </button>
                <div className="text-slate-300">
                Cache includes stored workspace data and progress indicators
              </div>
                {dataMessage ? <span className="text-xs text-slate-400">{dataMessage}</span> : null}
              </div>
            </Card>

            <Card id="workspace" title="Workspace">
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-xs font-bold uppercase tracking-widest text-slate-200">Size</div>
                    <div className="text-xs text-slate-400">Placeholder</div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value="50"
                    disabled
                    className="w-full accent-indigo-500 opacity-60 cursor-not-allowed"
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <div className="text-xs font-bold uppercase tracking-widest text-slate-200">Zoom</div>
                    <div className="text-xs text-slate-400">Placeholder</div>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value="50"
                    disabled
                    className="w-full accent-indigo-500 opacity-60 cursor-not-allowed"
                  />
                </div>
              </div>
            </Card>

            <Card
              id="theme"
              title="Theme"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setSelectedTheme('classic')}
                      className={[
                        'px-4 py-2 text-white font-bold rounded-lg shadow-sm transition-colors',
                        selectedTheme === 'classic'
                          ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-900/20'
                          : 'bg-slate-800 hover:bg-slate-700 shadow-black/30',
                      ].join(' ')}
                    >
                      Classic
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedTheme('modern_dark')}
                      className={[
                        'px-4 py-2 text-white font-bold rounded-lg shadow-sm transition-colors',
                        selectedTheme === 'modern_dark'
                          ? 'bg-indigo-600 hover:bg-indigo-500 shadow-indigo-900/20'
                          : 'bg-slate-800 hover:bg-slate-700 shadow-black/30',
                      ].join(' ')}
                    >
                      Modern Dark
                    </button>
                  </div>

                  {selectedTheme !== savedTheme ? (
                    <button
                      type="button"
                      onClick={handleSaveTheme}
                      className="px-4 py-2 text-white font-bold rounded-lg shadow-sm transition-colors bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20"
                      title="Save theme"
                    >
                      Save
                    </button>
                  ) : null}
                </div>
              </div>
            </Card>
          </div>
          <div>
          </div>
        </div>
      </main>
    </div>
  );
}
