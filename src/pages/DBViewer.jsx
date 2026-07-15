import { useEffect, useState } from 'react';
import { useLocation, useParams, useSearchParams } from 'react-router-dom';
import { ensureRelationalLoaded, ensureUploadedDbLoaded, getDuckDb } from '../db/duckdb';
import { getUploadedDatabaseMeta } from '../db/uploadStore';

export default function DBViewer() {
  const { dbName } = useParams();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const challengeId = searchParams.get('challenge');

  const [error, setError] = useState('');
  const [description, setDescription] = useState('');

  const [tables, setTables] = useState([]);
  const [selectedTable, setSelectedTable] = useState('');
  const [columns, setColumns] = useState([]);
  const [rows, setRows] = useState([]);

  const ensureDbLoaded = async (db) => {
    try {
      await ensureRelationalLoaded({ db, dbName });
      return;
    } catch {
      await ensureUploadedDbLoaded({ db, dbName });
    }
  };

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setError('');
        setDescription('');
        setTables([]);
        setSelectedTable('');
        setColumns([]);
        setRows([]);

        const isSandbox = location.pathname.startsWith('/sandbox/');

        if (isSandbox) {
          // Sandbox: only show a description if the user submitted one.
          try {
            const meta = await getUploadedDatabaseMeta(dbName);
            const txt = String(meta?.description || '').trim();
            if (txt && !cancelled) setDescription(txt);
          } catch {
            // ignore
          }
        } else {
          // Practice/other: use dataset-provided description.md if present.
          const descResp = await fetch(`/datasets/${encodeURIComponent(dbName)}/description.md`);
          if (descResp.ok) {
            const txt = await descResp.text();
            if (!cancelled) setDescription(txt);
          } else {
            // Fallback: uploaded sandbox DB description.
            try {
              const meta = await getUploadedDatabaseMeta(dbName);
              const txt = String(meta?.description || '').trim();
              if (txt && !cancelled) setDescription(txt);
            } catch {
              // ignore
            }
          }
        }

        const db = await getDuckDb();
        await ensureDbLoaded(db);

        const conn = await db.connect();
        try {
          const result = await conn.query('SHOW TABLES;');
          const arr = typeof result?.toArray === 'function' ? result.toArray() : [];
          const names = arr
            .map((r) => r?.name ?? r?.table_name ?? r?.table ?? Object.values(r ?? {})[0])
            .filter(Boolean)
            .map(String)
            .sort((a, b) => a.localeCompare(b));
          if (!cancelled) {
            setTables(names);
            setSelectedTable(names[0] ?? '');
          }
        } finally {
          await conn.close();
        }
      } catch (e) {
        if (!cancelled) setError(e?.message ?? String(e));
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [dbName, location.pathname]);

  useEffect(() => {
    let cancelled = false;
    if (!selectedTable) return;

    async function loadPreview() {
      try {
        setError('');
        setColumns([]);
        setRows([]);

        const db = await getDuckDb();
        await ensureDbLoaded(db);

        const conn = await db.connect();
        try {
          const result = await conn.query(`SELECT * FROM ${selectedTable} LIMIT 250;`);
          const cols = result?.schema?.fields?.map((f) => f.name) ?? [];
          const arr = typeof result?.toArray === 'function' ? result.toArray() : [];

          if (!cancelled) {
            setColumns(cols);
            setRows(arr);
          }
        } finally {
          await conn.close();
        }
      } catch (e) {
        if (!cancelled) setError(e?.message ?? String(e));
      }
    }

    void loadPreview();
    return () => {
      cancelled = true;
    };
  }, [dbName, selectedTable]);

  return (
    <div className="flex-1 min-h-0 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="h-full min-h-0 p-6 flex flex-col gap-4 overflow-hidden">
        <div className="space-y-1 shrink-0">
          <h2 className="text-2xl font-bold text-slate-100">{dbName}</h2>

          {description ? (
            <details className="text-sm text-slate-400 rounded-lg border border-slate-800 bg-slate-900/20 px-3 py-2">
              <summary className="cursor-pointer select-none list-none flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-300">Database structure</span>
                <span className="text-xs text-slate-500">click to expand</span>
              </summary>
              <pre className="mt-2 whitespace-pre-wrap text-xs leading-relaxed">{description}</pre>
            </details>
          ) : null}

          <p className="text-sm text-slate-400">{challengeId ? `Challenge: ${challengeId}` : 'DB preview.'}</p>
        </div>

        <div className="flex-1 min-h-0 rounded-xl border border-slate-800 bg-slate-900/20 overflow-hidden">
          {error ? (
            <div className="p-4 text-xs text-red-300 font-mono whitespace-pre-wrap">{error}</div>
          ) : (
            <div className="h-full w-full overflow-hidden flex">
              <div className="w-64 shrink-0 border-r border-slate-800 overflow-auto">
                <div className="p-3 text-xs font-bold uppercase tracking-widest text-slate-400">Tables</div>
                <div className="px-2 pb-3 space-y-1">
                  {tables.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setSelectedTable(t)}
                      className={`w-full text-left px-2 py-1.5 rounded-md text-sm ${
                        t === selectedTable
                          ? 'bg-indigo-600/20 text-indigo-200 border border-indigo-600/40'
                          : 'text-slate-200 hover:bg-slate-800/40'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                  {tables.length === 0 ? (
                    <div className="px-2 py-2 text-xs text-slate-400">No tables.</div>
                  ) : null}
                </div>
              </div>

              <div className="flex-1 min-w-0 overflow-auto">
                <div className="p-3 border-b border-slate-800 bg-slate-900/50">
                  <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    {selectedTable ? `Preview: ${selectedTable}` : 'Preview'}
                  </div>
                </div>
                <div className="h-full w-full overflow-auto">
                  <table className="min-w-full text-xs border-separate border-spacing-0">
                    <thead className="sticky top-0 z-10 bg-slate-900">
                      <tr>
                        {columns.map((h, idx) => (
                          <th
                            key={`${h}-${idx}`}
                            className="px-3 py-2 text-left font-semibold text-slate-200 border-b border-slate-800 border-r border-slate-800 whitespace-nowrap"
                          >
                            {h || `col_${idx + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, ridx) => (
                        <tr key={ridx} className="odd:bg-slate-950 even:bg-slate-900/30">
                          {columns.map((c, cidx) => (
                            <td
                              key={`${c}-${cidx}`}
                              className="px-3 py-2 text-slate-200 border-b border-slate-900 border-r border-slate-900 align-top whitespace-nowrap"
                            >
                              {r?.[c] == null ? '' : String(r[c])}
                            </td>
                          ))}
                        </tr>
                      ))}
                      {rows.length === 0 ? (
                        <tr>
                          <td className="px-3 py-3 text-slate-400" colSpan={Math.max(1, columns.length)}>
                            No rows to show.
                          </td>
                        </tr>
                      ) : null}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

