import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getUploadedDatabaseTables } from '../db/uploadStore';

export default function CSVViewer() {
  const { dbName } = useParams();
  const [error, setError] = useState('');
  const [raw, setRaw] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setError('');
        setRaw('');

        const url = `/datasets/${encodeURIComponent(dbName)}`;
        const resp = await fetch(url);
        if (resp.ok) {
          const t = await resp.text();
          const sniff = t.trimStart().slice(0, 50).toLowerCase();
          if (sniff.startsWith('<!doctype html') || sniff.startsWith('<html')) {
            throw new Error(
              `Dataset URL did not return a CSV. Got HTML instead from ${url}. ` +
                `Make sure the file exists at public/datasets/${dbName}.`,
            );
          }
          if (!cancelled) setRaw(t);
          return;
        }

        // Fallback: uploaded sandbox DB with exactly one table.
        const tables = await getUploadedDatabaseTables(dbName);
        if (!tables || tables.length === 0) {
          throw new Error(`Failed to load ${url} (${resp.status}). No uploaded tables found for "${dbName}".`);
        }
        if (tables.length !== 1) {
          throw new Error(`"${dbName}" has ${tables.length} tables. Use the DB viewer instead.`);
        }

        const t0 = tables[0];
        const fileName = String(t0.fileName || '').toLowerCase();
        const fileType = String(t0.fileType || '').toLowerCase();
        const bytes = new Uint8Array(t0.bytes);

        let csvText = '';
        if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileType.includes('spreadsheet')) {
          const { read, utils } = await import('xlsx');
          const workbook = read(bytes, { type: 'array' });
          const firstSheetName = workbook.SheetNames?.[0];
          if (!firstSheetName) throw new Error('Excel file has no sheets.');
          csvText = utils.sheet_to_csv(workbook.Sheets[firstSheetName]);
        } else {
          csvText = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
        }

        if (!cancelled) setRaw(csvText);
      } catch (e) {
        if (!cancelled) setError(e?.message ?? String(e));
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [dbName]);

  const { headers, rows, truncated } = useMemo(() => {
    if (!raw) return { headers: [], rows: [], truncated: false };

    const out = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    const pushField = () => {
      row.push(field);
      field = '';
    };

    const pushRow = () => {
      out.push(row);
      row = [];
    };

    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      const next = raw[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          field += '"';
          i++;
          continue;
        }
        if (ch === '"') {
          inQuotes = false;
          continue;
        }
        field += ch;
        continue;
      }

      if (ch === '"') {
        inQuotes = true;
        continue;
      }
      if (ch === ',') {
        pushField();
        continue;
      }
      if (ch === '\r') continue;
      if (ch === '\n') {
        pushField();
        pushRow();
        continue;
      }
      field += ch;
    }

    pushField();
    if (row.length > 1 || row[0] !== '') pushRow();

    const headersRow = out[0] ?? [];
    const bodyRows = out.slice(1);

    const MAX_ROWS = 250;
    const trimmedRows = bodyRows.slice(0, MAX_ROWS);

    return {
      headers: headersRow,
      rows: trimmedRows,
      truncated: bodyRows.length > MAX_ROWS,
    };
  }, [raw]);

  return (
    <div className="flex-1 min-h-0 bg-slate-950 text-slate-100 overflow-hidden">
      <div className="h-full min-h-0 p-6 flex flex-col gap-4 overflow-hidden">
        <div className="space-y-1 shrink-0">
          <h2 className="text-2xl font-bold text-slate-100">{dbName}</h2>
          <p className="text-sm text-slate-400">
            {truncated ? 'Showing first 250 rows.' : 'CSV preview.'}
          </p>
        </div>

        <div className="flex-1 min-h-0 rounded-xl border border-slate-800 bg-slate-900/20 overflow-hidden">
          {error ? (
            <div className="p-4 text-xs text-red-300 font-mono whitespace-pre-wrap">{error}</div>
          ) : (
            <div className="h-full w-full overflow-auto">
              <table className="min-w-full text-xs border-separate border-spacing-0">
                <thead className="sticky top-0 z-10 bg-slate-900">
                  <tr>
                    {headers.map((h, idx) => (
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
                      {headers.map((_, cidx) => (
                        <td
                          key={cidx}
                          className="px-3 py-2 text-slate-200 border-b border-slate-900 border-r border-slate-900 align-top whitespace-nowrap"
                        >
                          {r[cidx] ?? ''}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
