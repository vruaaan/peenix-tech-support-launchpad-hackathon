import * as duckdb from '@duckdb/duckdb-wasm';

let duckDbPromise;

async function createDuckDb() {
  const bundles = duckdb.getJsDelivrBundles();
  const bundle = await duckdb.selectBundle(bundles);

  const worker = await duckdb.createWorker(bundle.mainWorker);
  const logger = new duckdb.ConsoleLogger();
  const db = new duckdb.AsyncDuckDB(logger, worker);
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker);
  return db;
}

export function getDuckDb() {
  if (!duckDbPromise) {
    duckDbPromise = createDuckDb();
  }
  return duckDbPromise;
}

export async function ensureCsvLoaded({ db, dbName, tableName = 'cefest' }) {
  const csvUrl = `/datasets/${encodeURIComponent(dbName)}`;
  const csvPath = dbName;

  const resp = await fetch(csvUrl);
  if (!resp.ok) {
    throw new Error(`Failed to load dataset: ${csvUrl} (${resp.status})`);
  }

  const buf = new Uint8Array(await resp.arrayBuffer());

  // Vite SPA fallback can return index.html with 200 for missing static assets.
  // If we accidentally load HTML here, DuckDB will infer bogus columns like "<!doctype html>".
  const sniff = new TextDecoder('utf-8', { fatal: false }).decode(buf.slice(0, 200)).trimStart();
  if (sniff.startsWith('<!doctype html') || sniff.startsWith('<html')) {
    throw new Error(
      `Dataset URL did not return a CSV. Got HTML instead from ${csvUrl}. ` +
        `Make sure the file exists at public/datasets/${dbName}.`,
    );
  }

  await db.registerFileBuffer(csvPath, buf);

  const conn = await db.connect();
  try {
    await conn.query(`CREATE OR REPLACE TABLE ${tableName} AS SELECT * FROM read_csv_auto('${csvPath}', HEADER=true);`);
  } finally {
    await conn.close();
  }
}
