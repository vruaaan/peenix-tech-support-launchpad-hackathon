import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getDuckDb, loadCsvFileAsTable, loadXlsxFileAsTable } from '../db/duckdb';
import { saveUploadedDatabase } from '../db/uploadStore';

export default function UploadDB() {
  const navigate = useNavigate();
  const [dbName, setDbName] = useState('');
  const [dbDescription, setDbDescription] = useState('');
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [showNameError, setShowNameError] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const normalizedDbName = useMemo(() => String(dbName || '').trim(), [dbName]);
  const normalizedDbDescription = useMemo(() => String(dbDescription || '').trim(), [dbDescription]);

  const helperText = useMemo(() => {
    if (items.length === 0) return 'Choose one or more files. Each file becomes a table.';
    return `${items.length} table(s) selected.`;
  }, [items.length]);

  const onPickFiles = (fileList) => {
    const next = Array.from(fileList ?? []).map((f) => {
      const base = String(f.name).replace(/\.[^/.]+$/, '');
      return {
        id: `${f.name}-${f.size}-${f.lastModified}`,
        file: f,
        tableName: base,
      };
    });
    setItems((prev) => [...prev, ...next]);
  };

  const updateTableName = (id, tableName) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, tableName } : it)));
  };

  const removeItem = (id) => setItems((prev) => prev.filter((it) => it.id !== id));

  const doUpload = async () => {
    if (items.length === 0) return;
    if (!normalizedDbName) {
      setShowNameError(true);
      setError('Please name your database before uploading.');
      return;
    }
    setIsUploading(true);
    setError('');
    setShowNameError(false);

    try {
      const db = await getDuckDb();
      const loaded = [];
      const persistedTables = [];

      for (const it of items) {
        const raw = new Uint8Array(await it.file.arrayBuffer());
        // Some consumers can transfer/detach the underlying ArrayBuffer. Use copies.
        const bufForDuckDb = raw.slice();
        const bufForIdb = raw.slice();
        const name = it.file.name.toLowerCase();

        let table;
        if (name.endsWith('.csv') || name.endsWith('.tsv') || name.endsWith('.txt')) {
          table = await loadCsvFileAsTable({
            db,
            fileName: it.file.name,
            buffer: bufForDuckDb,
            tableName: it.tableName,
          });
          persistedTables.push({
            tableName: it.tableName,
            fileName: it.file.name,
            fileType: it.file.type || 'text/csv',
            bytes: bufForIdb.buffer,
          });
        } else if (name.endsWith('.xlsx') || name.endsWith('.xls')) {
          table = await loadXlsxFileAsTable({
            db,
            fileName: it.file.name,
            buffer: bufForDuckDb,
            tableName: it.tableName,
          });
          persistedTables.push({
            tableName: it.tableName,
            fileName: it.file.name,
            fileType: it.file.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            bytes: bufForIdb.buffer,
          });
        } else {
          throw new Error(`Unsupported file type: ${it.file.name}`);
        }

        loaded.push(table);
      }

      await saveUploadedDatabase({
        dbName: normalizedDbName,
        description: normalizedDbDescription || '',
        tables: persistedTables,
      });

      navigate(`/sandbox/queries/${encodeURIComponent(normalizedDbName)}`);
    } catch (e) {
      setError(e?.message ?? String(e));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-950 text-slate-100 overflow-auto">
      <main className="p-6 min-h-0 h-full flex flex-col">
        <div className="w-full flex-1 min-h-0 space-y-6">
          <div className="space-y-1">
            <h2 className="text-3xl font-bold text-slate-100">Upload Database</h2>
            <p className="text-slate-400">
              Supports .csv and .xlsx formats
            </p>
          </div>

          <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-4 flex-1 min-h-0 flex flex-col">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Database name
              </div>
              <input
                value={dbName}
                onChange={(e) => {
                  setDbName(e.target.value);
                  setError('');
                  setShowNameError(false);
                }}
                className={`w-full px-3 py-2 bg-slate-950/30 border rounded-lg text-sm text-slate-100 placeholder:text-slate-500 ${
                  showNameError ? 'border-red-500/70' : 'border-slate-700'
                }`}
                placeholder="name your database"
              />
              {showNameError ? (
                <div className="text-xs text-red-300 bg-red-950/30 border border-red-900/40 rounded-lg px-3 py-2">
                  database name required.
                </div>
              ) : null}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Database description (optional)
              </div>
              <textarea
                value={dbDescription}
                onChange={(e) => setDbDescription(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 bg-slate-950/30 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500 resize-y"
                placeholder="describe the relationships between your tables"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-400">File</div>
              <input
                type="file"
                multiple
                accept=".csv,.tsv,.txt,.xlsx,.xls"
                onChange={(e) => onPickFiles(e.target.files)}
                className="block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-slate-100 hover:file:bg-slate-700"
              />
              <div className="text-xs text-slate-400">{helperText}</div>
            </div>

            {items.length > 0 ? (
              <div className="space-y-2 flex-1 min-h-0">
                <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Tables</div>
                <div className="divide-y divide-slate-800 rounded-lg border border-slate-800 overflow-hidden overflow-auto flex-1 min-h-0">
                  {items.map((it) => (
                    <div key={it.id} className="p-3 bg-slate-950/30 flex items-center gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-slate-200 truncate">{it.file.name}</div>
                        <div className="text-xs text-slate-400">
                          {Math.round(it.file.size / 1024)} KB
                        </div>
                      </div>
                      <div className="w-56">
                        <input
                          value={it.tableName}
                          onChange={(e) => updateTableName(it.id, e.target.value)}
                          className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder:text-slate-500"
                          placeholder="table_name"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(it.id)}
                        className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
                <div className="text-xs text-slate-500">
                  Tip: table names will be sanitized to SQL identifiers (letters/numbers/underscores).
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="text-xs text-red-300 font-mono whitespace-pre-wrap">{error}</div>
            ) : null}

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={doUpload}
                disabled={items.length === 0 || isUploading}
                className={`px-4 py-2 text-white font-semibold rounded-lg transition-colors ${
                  items.length === 0 || isUploading
                    ? 'bg-emerald-600/50 cursor-not-allowed'
                    : 'bg-emerald-600 hover:bg-emerald-500'
                }`}
              >
                {isUploading ? 'Uploading…' : 'Upload'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
