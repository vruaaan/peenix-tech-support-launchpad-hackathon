const STORAGE_KEY = 'sqleazy:sandbox-queries';

function readAllQueries() {
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '{}');
    return value && typeof value === 'object' ? value : {};
  } catch {
    return {};
  }
}

function writeAllQueries(value) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
}

export function listStoredQueries(dbName) {
  const queries = readAllQueries()[String(dbName)] ?? [];
  return [...queries].sort((a, b) => (b.updatedAt ?? 0) - (a.updatedAt ?? 0));
}

export function createStoredQuery(dbName, name) {
  const databaseName = String(dbName ?? '').trim();
  const queryName = String(name ?? '').trim();
  if (!databaseName || !queryName) throw new Error('Query name is required.');

  const allQueries = readAllQueries();
  const now = Date.now();
  const query = {
    id: globalThis.crypto?.randomUUID?.() ?? `${now}-${Math.random().toString(36).slice(2)}`,
    name: queryName,
    createdAt: now,
    updatedAt: now,
  };

  allQueries[databaseName] = [query, ...(allQueries[databaseName] ?? [])];
  writeAllQueries(allQueries);
  return query;
}

export function deleteStoredQuery(dbName, queryId) {
  const databaseName = String(dbName ?? '');
  const id = String(queryId ?? '');
  const allQueries = readAllQueries();
  allQueries[databaseName] = (allQueries[databaseName] ?? []).filter((query) => query.id !== id);
  writeAllQueries(allQueries);
  window.localStorage.removeItem(`sqleazy:blockly:sandbox:${databaseName}:query:${id}`);
}

