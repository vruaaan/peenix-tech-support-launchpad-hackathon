const DB_NAME = 'sqleazy_uploads';
const DB_VERSION = 1;

const STORES = {
  dbs: 'dbs',
  tables: 'tables',
};

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORES.dbs)) {
        db.createObjectStore(STORES.dbs, { keyPath: 'dbName' });
      }
      if (!db.objectStoreNames.contains(STORES.tables)) {
        const store = db.createObjectStore(STORES.tables, { keyPath: 'key' });
        store.createIndex('by_db', 'dbName', { unique: false });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    tx.onerror = () => reject(tx.error);
  });
}

export async function listUploadedDatabases() {
  const db = await openDb();
  const tx = db.transaction([STORES.dbs], 'readonly');
  const store = tx.objectStore(STORES.dbs);

  const items = await new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = () => resolve(req.result ?? []);
    req.onerror = () => reject(req.error);
  });

  await txDone(tx);
  db.close();

  return items.sort((a, b) => (b?.updatedAt ?? 0) - (a?.updatedAt ?? 0));
}

export async function getUploadedDatabaseMeta(dbName) {
  const db = await openDb();
  const tx = db.transaction([STORES.dbs], 'readonly');
  const store = tx.objectStore(STORES.dbs);

  const meta = await new Promise((resolve, reject) => {
    const req = store.get(String(dbName));
    req.onsuccess = () => resolve(req.result ?? null);
    req.onerror = () => reject(req.error);
  });

  await txDone(tx);
  db.close();
  return meta;
}

export async function getUploadedDatabaseTables(dbName) {
  const db = await openDb();
  const tx = db.transaction([STORES.tables], 'readonly');
  const store = tx.objectStore(STORES.tables);
  const idx = store.index('by_db');

  const tables = await new Promise((resolve, reject) => {
    const req = idx.getAll(String(dbName));
    req.onsuccess = () => resolve(req.result ?? []);
    req.onerror = () => reject(req.error);
  });

  await txDone(tx);
  db.close();

  return tables
    .map((t) => ({
      dbName: t.dbName,
      tableName: t.tableName,
      fileName: t.fileName,
      fileType: t.fileType,
      bytes: t.bytes,
      uploadedAt: t.uploadedAt,
    }))
    .sort((a, b) => (a?.tableName ?? '').localeCompare(b?.tableName ?? ''));
}

export async function saveUploadedDatabase({ dbName, description, tables }) {
  const name = String(dbName ?? '').trim();
  if (!name) throw new Error('dbName is required.');

  const now = Date.now();
  const db = await openDb();
  const tx = db.transaction([STORES.dbs, STORES.tables], 'readwrite');
  const dbStore = tx.objectStore(STORES.dbs);
  const tableStore = tx.objectStore(STORES.tables);

  // Remove previous tables for this dbName.
  const existingKeys = await new Promise((resolve, reject) => {
    const keys = [];
    const idx = tableStore.index('by_db');
    const cursorReq = idx.openCursor(IDBKeyRange.only(name));
    cursorReq.onsuccess = () => {
      const cursor = cursorReq.result;
      if (!cursor) return resolve(keys);
      keys.push(cursor.primaryKey);
      cursor.continue();
    };
    cursorReq.onerror = () => reject(cursorReq.error);
  });

  for (const key of existingKeys) {
    tableStore.delete(key);
  }

  const tableMetas = [];
  for (const t of tables ?? []) {
    const tableName = String(t.tableName ?? '').trim();
    if (!tableName) throw new Error('Each table must have a tableName.');
    if (!(t.bytes instanceof ArrayBuffer)) throw new Error(`Missing bytes for table ${tableName}.`);

    const key = `${name}::${tableName}`;
    tableStore.put({
      key,
      dbName: name,
      tableName,
      fileName: String(t.fileName ?? tableName),
      fileType: String(t.fileType ?? ''),
      bytes: t.bytes,
      uploadedAt: now,
    });
    tableMetas.push({ tableName, fileName: String(t.fileName ?? tableName), fileType: String(t.fileType ?? '') });
  }

  dbStore.put({
    dbName: name,
    description: String(description ?? ''),
    updatedAt: now,
    tables: tableMetas,
  });

  await txDone(tx);
  db.close();
}

export async function deleteUploadedDatabase(dbName) {
  const name = String(dbName ?? '').trim();
  if (!name) throw new Error('dbName is required.');

  const db = await openDb();
  const tx = db.transaction([STORES.dbs, STORES.tables], 'readwrite');
  const dbStore = tx.objectStore(STORES.dbs);
  const tableStore = tx.objectStore(STORES.tables);

  const idx = tableStore.index('by_db');
  const keys = await new Promise((resolve, reject) => {
    const out = [];
    const req = idx.openCursor(IDBKeyRange.only(name));
    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor) return resolve(out);
      out.push(cursor.primaryKey);
      cursor.continue();
    };
    req.onerror = () => reject(req.error);
  });

  for (const k of keys) tableStore.delete(k);
  dbStore.delete(name);

  await txDone(tx);
  db.close();
}

