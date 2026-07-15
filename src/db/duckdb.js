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

let relationalLoadedFor;
const relationalLoadPromises = new Map();

export async function ensureRelationalLoaded({ db, dbName }) {
  if (relationalLoadedFor === dbName) return;
  if (relationalLoadPromises.has(dbName)) {
    await relationalLoadPromises.get(dbName);
    return;
  }

  const base = `/datasets/${encodeURIComponent(dbName)}`;
  const schemaUrl = `${base}/schema.sql`;
  const seedUrl = `${base}/seed.sql`;

  const loadPromise = (async () => {
    const [schemaResp, seedResp] = await Promise.all([fetch(schemaUrl), fetch(seedUrl)]);
    if (!schemaResp.ok) {
      throw new Error(`Failed to load relational schema: ${schemaUrl} (${schemaResp.status})`);
    }
    if (!seedResp.ok) {
      throw new Error(`Failed to load relational seed: ${seedUrl} (${seedResp.status})`);
    }

    const schemaSql = await schemaResp.text();
    const seedSql = await seedResp.text();

    const conn = await db.connect();
    try {
      // Make repeated loads safe (e.g. hot reload, multiple components calling ensureRelationalLoaded).
      // Drop any existing user tables before re-creating + seeding.
      const existing = await conn.query('SHOW TABLES;');
      const arr = typeof existing?.toArray === 'function' ? existing.toArray() : [];
      const tables = arr
        .map((r) => r?.name ?? r?.table_name ?? r?.table ?? Object.values(r ?? {})[0])
        .filter(Boolean)
        .map(String);

      for (const t of tables) {
        await conn.query(`DROP TABLE IF EXISTS ${t};`);
      }

      await conn.query(schemaSql);
      await conn.query(seedSql);
      relationalLoadedFor = dbName;
    } finally {
      await conn.close();
    }
  })();

  relationalLoadPromises.set(dbName, loadPromise);
  try {
    await loadPromise;
  } finally {
    relationalLoadPromises.delete(dbName);
  }
}
