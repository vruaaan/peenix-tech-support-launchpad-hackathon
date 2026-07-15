import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockDatabases } from '../data/mockData';
import { deleteUploadedDatabase, listUploadedDatabases } from '../db/uploadStore';

export default function Sandbox() {
  const navigate = useNavigate();

  const [uploadedDbs, setUploadedDbs] = useState([]);
  const [deleteError, setDeleteError] = useState('');
  const [deleteMode, setDeleteMode] = useState(false);
  const [selectedToDelete, setSelectedToDelete] = useState(() => new Set());

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const dbs = await listUploadedDatabases();
        if (!cancelled) setUploadedDbs(dbs);
      } catch {
        if (!cancelled) setUploadedDbs([]);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshUploaded = async () => {
    const dbs = await listUploadedDatabases();
    setUploadedDbs(dbs);
  };

  const uploadedNameSet = useMemo(() => new Set(uploadedDbs.map((d) => String(d.dbName))), [uploadedDbs]);

  const databases =
    uploadedDbs.length > 0
      ? uploadedDbs.map((d) => ({
          id: String(d?.dbName ?? 'uploaded'),
          name: String(d?.dbName ?? 'uploaded'),
          date: new Date(d?.updatedAt || Date.now()).toLocaleString(),
          size: `${(d?.tables?.length ?? 0)} table(s)`,
        }))
      : mockDatabases;

  const toggleSelected = (dbName) => {
    setSelectedToDelete((prev) => {
      const next = new Set(prev);
      const key = String(dbName);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const enterDeleteMode = () => {
    setDeleteError('');
    setDeleteMode(true);
    setSelectedToDelete(new Set());
  };

  const exitDeleteMode = () => {
    setDeleteMode(false);
    setSelectedToDelete(new Set());
  };

  const handleDeleteSelected = async () => {
    try {
      setDeleteError('');
      if (uploadedDbs.length === 0) return;

      const selected = Array.from(selectedToDelete);
      if (selected.length === 0) return;

      const ok = window.confirm(`Delete ${selected.length} selected database(s)? This cannot be undone.`);
      if (!ok) return;

      for (const name of selected) {
        await deleteUploadedDatabase(name);
      }

      await refreshUploaded();
      exitDeleteMode();
    } catch (e) {
      setDeleteError(e?.message ?? String(e));
    }
  };

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 overflow-auto">
      <main className="p-6">
        <div className="w-full space-y-6">
          <div className="flex items-start justify-between gap-6">
            <div className="space-y-0">
              <h2 className="text-3xl font-bold text-slate-100">Your Databases</h2>
            </div>

            <div className="shrink-0 flex items-center gap-3">
              {uploadedDbs.length > 0 ? (
                <button
                  type="button"
                  onClick={deleteMode ? handleDeleteSelected : enterDeleteMode}
                  disabled={deleteMode && selectedToDelete.size === 0}
                  className={`px-5 py-2.5 text-white font-semibold rounded-lg shadow-sm transition-colors ${
                    deleteMode && selectedToDelete.size === 0
                      ? 'bg-rose-600/40 cursor-not-allowed shadow-rose-900/10'
                      : 'bg-rose-600 hover:bg-rose-500 shadow-rose-900/20'
                  }`}
                >
                  {deleteMode ? `Delete (${selectedToDelete.size})` : 'Delete'}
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

              <button
                type="button"
                onClick={() => navigate('/sandbox/upload')}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg shadow-sm shadow-emerald-900/20 transition-colors"
              >
                + Upload Database
              </button>
            </div>
          </div>

          {deleteError ? (
            <div className="text-xs text-red-300 bg-red-950/30 border border-red-900/40 rounded-xl px-4 py-3">
              {deleteError}
            </div>
          ) : null}

          {databases.length === 0 ? (
            <div className="p-6 bg-slate-900/40 border border-slate-800 rounded-xl text-slate-300">
              <div className="font-semibold text-slate-100">No databases yet</div>
              <div className="text-sm text-slate-400 mt-1">
                Upload a dataset to start querying in sandbox mode.
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              {databases.map((db) => (
                <div
                  key={db.id}
                  className="p-5 bg-slate-900 border border-slate-800 rounded-xl hover:border-indigo-500 hover:shadow-md hover:shadow-black/30 transition-all"
                >
                  <div className="flex items-start justify-between gap-6">
                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex items-center gap-3 min-w-0">
                        {deleteMode && uploadedNameSet.has(db.name) ? (
                          <label className="flex items-center gap-2 shrink-0">
                            <input
                              type="checkbox"
                              checked={selectedToDelete.has(db.name)}
                              onChange={() => toggleSelected(db.name)}
                              className="h-4 w-4 accent-red-500"
                            />
                          </label>
                        ) : null}

                        <h3 className="text-lg font-semibold text-slate-100 truncate">{db.name}</h3>
                        <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                          Sandbox
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        Uploaded: <span className="text-slate-200">{db.date}</span> · Size:{' '}
                        <span className="text-slate-200">{db.size}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/sandbox/editor/${encodeURIComponent(db.name)}`)}
                      className="shrink-0 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-lg shadow-sm shadow-indigo-900/20 transition-colors"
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
