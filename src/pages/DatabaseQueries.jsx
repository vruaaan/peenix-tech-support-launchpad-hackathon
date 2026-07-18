import { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createStoredQuery, deleteStoredQuery, listStoredQueries } from '../db/queryStore';

export default function DatabaseQueries() {
  const { dbName } = useParams();
  const navigate = useNavigate();
  const [queries, setQueries] = useState(() => listStoredQueries(dbName));
  const [queryName, setQueryName] = useState('');
  const [error, setError] = useState('');
  const [showNameError, setShowNameError] = useState(false);
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedToDelete, setSelectedToDelete] = useState(() => new Set());
  const nameInputRef = useRef(null);

  const openQuery = (query) => {
    navigate(
      `/sandbox/editor/${encodeURIComponent(dbName)}?query=${encodeURIComponent(query.id)}&queryName=${encodeURIComponent(query.name)}`,
    );
  };

  const selectedCount = selectedToDelete.size;
  const selectedIdSet = useMemo(() => new Set(Array.from(selectedToDelete).map(String)), [selectedToDelete]);

  const toggleSelected = (id) => {
    setSelectedToDelete((prev) => {
      const next = new Set(prev);
      const key = String(id);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const enterDeleteMode = () => {
    setError('');
    setDeleteMode(true);
    setSelectedToDelete(new Set());
  };

  const exitDeleteMode = () => {
    setDeleteMode(false);
    setSelectedToDelete(new Set());
  };

  const handleDeleteSelected = () => {
    try {
      setError('');
      if (queries.length === 0) return;

      const selected = Array.from(selectedToDelete);
      if (selected.length === 0) return;

      const ok = window.confirm(
        `Delete ${selected.length} selected quer${selected.length === 1 ? 'y' : 'ies'}? This cannot be undone.`,
      );
      if (!ok) return;

      for (const id of selected) {
        deleteStoredQuery(dbName, id);
      }

      setQueries(listStoredQueries(dbName));
      exitDeleteMode();
    } catch (e) {
      setError(e?.message ?? String(e));
    }
  };

  const handleCreate = (event) => {
    event.preventDefault();
    try {
      const trimmed = queryName.trim();
      if (!trimmed) {
        setShowNameError(true);
        setError('Please name your query before creating it.');
        nameInputRef.current?.focus?.();
        return;
      }

      const query = createStoredQuery(dbName, trimmed);
      setQueries(listStoredQueries(dbName));
      setQueryName('');
      setError('');
      setShowNameError(false);
      openQuery(query);
    } catch (e) {
      setError(e?.message ?? String(e));
    }
  };

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 overflow-auto">
      <main className="p-6">
        <div className="w-full space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold">{dbName} Database Queries</h2>
              <p className="mt-1 text-sm text-slate-400">
                Create or reopen block queries for <span className="text-slate-200">{dbName}</span>.
              </p>
            </div>

            <div className="shrink-0 flex flex-wrap items-center gap-3">
              {queries.length > 0 ? (
                <button
                  type="button"
                  onClick={deleteMode ? handleDeleteSelected : enterDeleteMode}
                  disabled={deleteMode && selectedCount === 0}
                  className={`px-5 py-2.5 text-white font-semibold rounded-lg shadow-sm transition-colors ${
                    deleteMode && selectedCount === 0
                      ? 'bg-rose-600/40 cursor-not-allowed shadow-rose-900/10'
                      : 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/20'
                  }`}
                >
                  {deleteMode ? `Delete (${selectedCount})` : 'Delete'}
                </button>
              ) : null}

              {deleteMode ? (
                <button
                  type="button"
                  onClick={exitDeleteMode}
                  className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg transition-colors"
                >
                  Cancel
                </button>
              ) : null}

              <form onSubmit={handleCreate} className="flex items-center gap-3">
                <input
                  ref={nameInputRef}
                  value={queryName}
                  onChange={(event) => {
                    setQueryName(event.target.value);
                    setError('');
                    setShowNameError(false);
                  }}
                  placeholder="Query name"
                  aria-label="Query name"
                  className={`w-72 px-3 py-2.5 bg-slate-900 border rounded-lg text-sm outline-none focus:border-indigo-500 ${
                    showNameError ? 'border-red-500/70' : 'border-slate-700'
                  }`}
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg transition-colors"
                >
                  + Create Query
                </button>
              </form>
            </div>
          </div>

          {error ? <div className="text-sm text-red-300">{error}</div> : null}

          {queries.length === 0 ? (
            <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-xl">
              <div className="font-semibold">No saved queries yet</div>
              <div className="mt-1 text-sm text-slate-400">Name your first query to open the block editor.</div>
            </div>
          ) : (
            <div className="grid gap-4">
              {queries.map((query) => (
                <div key={query.id} className="p-5 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between gap-6">
                  <div className="min-w-0">
                    <div className="flex items-center gap-3 min-w-0">
                      {deleteMode ? (
                        <label className="flex items-center gap-2 shrink-0">
                          <input
                            type="checkbox"
                            checked={selectedIdSet.has(String(query.id))}
                            onChange={() => toggleSelected(query.id)}
                            className="h-4 w-4 accent-red-500"
                          />
                        </label>
                      ) : null}

                      <h3 className="text-lg font-semibold truncate">{query.name}</h3>
                    </div>
                    <p className="mt-1 text-xs text-slate-400">
                      Created {new Date(query.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => openQuery(query)}
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg transition-colors"
                    >
                      Open
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
