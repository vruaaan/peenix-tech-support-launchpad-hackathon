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

function sanitizeIdentifier(input) {
  const base = String(input ?? 'table')
    .trim()
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_]+/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!base) return 'table';
  if (/^[0-9]/.test(base)) return `t_${base}`;
  return base;
}

export async function loadCsvFileAsTable({ db, fileName, buffer, tableName }) {
  const csvPath = fileName || `${tableName}.csv`;
  const finalTableName = sanitizeIdentifier(tableName || fileName);

  await db.registerFileBuffer(csvPath, buffer);
  const conn = await db.connect();
  try {
    await conn.query(
      `CREATE OR REPLACE TABLE ${finalTableName} AS SELECT * FROM read_csv_auto('${csvPath}', HEADER=true);`,
    );
  } finally {
    await conn.close();
  }

  return finalTableName;
}

export async function loadXlsxFileAsTable({ db, fileName, buffer, tableName }) {
  const { read, utils } = await import('xlsx');

  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const workbook = read(bytes, { type: 'array' });
  const firstSheetName = workbook.SheetNames?.[0];
  if (!firstSheetName) throw new Error('Excel file has no sheets.');

  const sheet = workbook.Sheets[firstSheetName];
  const csvText = utils.sheet_to_csv(sheet);
  const csvBuf = new TextEncoder().encode(csvText);

  return loadCsvFileAsTable({
    db,
    fileName: fileName ? fileName.replace(/\.(xlsx|xls)$/i, '.csv') : 'sheet.csv',
    buffer: csvBuf,
    tableName: tableName || (fileName ? fileName.replace(/\.[^/.]+$/, '') : firstSheetName),
  });
}

const uploadedLoadedFor = new Set();

export async function ensureUploadedDbLoaded({ db, dbName }) {
  const name = String(dbName ?? '').trim();
  if (!name) throw new Error('dbName is required.');

  const { getUploadedDatabaseTables } = await import('./uploadStore');
  const tables = await getUploadedDatabaseTables(name);
  if (!tables || tables.length === 0) {
    throw new Error(`No uploaded tables found for database "${name}".`);
  }

  if (uploadedLoadedFor.has(name)) {
    const expected = tables.map((t) => sanitizeIdentifier(t.tableName));
    const conn = await db.connect();
    try {
      const existing = await conn.query('SHOW TABLES;');
      const arr = typeof existing?.toArray === 'function' ? existing.toArray() : [];
      const present = new Set(
        arr
          .map((r) => r?.name ?? r?.table_name ?? r?.table ?? Object.values(r ?? {})[0])
          .filter(Boolean)
          .map(String),
      );

      const ok = expected.every((t) => present.has(t));
      if (ok) return;
    } finally {
      await conn.close();
    }
  }

  for (const t of tables) {
    const bytes = new Uint8Array(t.bytes);
    const fileName = t.fileName || `${t.tableName}.csv`;
    const fileType = String(t.fileType || '').toLowerCase();

    if (
      fileName.toLowerCase().endsWith('.xlsx') ||
      fileName.toLowerCase().endsWith('.xls') ||
      fileType.includes('spreadsheet')
    ) {
      await loadXlsxFileAsTable({
        db,
        fileName,
        buffer: bytes,
        tableName: t.tableName,
      });
      continue;
    }

    await loadCsvFileAsTable({
      db,
      fileName,
      buffer: bytes,
      tableName: t.tableName,
    });
  }

  uploadedLoadedFor.add(name);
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
      uploadedLoadedFor.clear();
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
