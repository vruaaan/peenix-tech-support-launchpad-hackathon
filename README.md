# SQLEAZY

SQLEAZY is a **visual SQL learning app**. Users build queries with **Blockly blocks** and run them against an **in-browser database** — no backend required.

## Features

- **Practice Mode** — guided question bank with bundled datasets.
- **Sandbox Mode** — upload your own tables (CSV / Excel), save them locally, and build reusable block queries.
- **Autoregressive Model** — suggests the next block based on the current query shape.

## Tech Stack

| Layer | Technology |
|---|---|
| UI | React (Vite), Tailwind CSS |
| Routing | `react-router-dom` |
| Visual query builder | Google Blockly (`blockly` + `@blockly/field-colour`) |
| SQL execution (in-browser) | `@duckdb/duckdb-wasm` |
| Sandbox persistence (local) | IndexedDB (uploaded tables) + `localStorage` (saved queries + Blockly XML) |
| File parsing | `xlsx` (Excel → CSV for import) |
| Optional suggestions | `onnxruntime-web`, loading an ONNX model from `src/models/` |
| Deploy | Vercel SPA rewrite (`vercel.json`) |

## Getting Started

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## How the App Works

### 1. Blocks → SQL (+ parameters)

The block toolbox and SQL generator live in:
- `src/components/BlockEditor.jsx`
- `src/blocks/sqlBlocks.js` 

As the workspace changes, the generator produces three outputs:

| Output | Description |
|---|---|
| `sql` | Parameterized SQL using `?` placeholders |
| `params` | Ordered parameter array |
| `displaySql` | User-friendly preview with params rendered as literals (display-only) |

When executing, the app uses DuckDB prepared statements whenever `params.length > 0`.

### 2. DuckDB-Wasm runs everything in the browser

DuckDB is instantiated once and reused via `src/db/duckdb.js#getDuckDb()`.

Data loading paths:

| Context | Behavior |
|---|---|
| Practice (CSV) | Fetches `public/datasets/<file>.csv` and creates a table via `read_csv_auto(...)` (`ensureCsvLoaded`) |
| Practice (relational) | Fetches `public/datasets/<dbName>/schema.sql` + `seed.sql` and runs them (`ensureRelationalLoaded`) |
| Sandbox uploads | Reads picked files, creates tables in DuckDB, and stores raw bytes to IndexedDB for persistence (`ensureUploadedDbLoaded`) |

### 3. Storage model (no backend)

| Data | Location |
|---|---|
| Uploaded sandbox "databases" (table bytes + metadata) | `src/db/uploadStore.js` — IndexedDB DB: `sqleazy_uploads` |
| Saved sandbox queries list | `src/db/queryStore.js` — `localStorage` key: `sqleazy:sandbox-queries` |
| Blockly workspace autosave (per editor context) | `localStorage` keys like `sqleazy:blockly:<cacheKey>` |
| Practice progress | `src/lib/practiceProgress.js` — `localStorage` key: `sqleazy:practiceProgress:v1` |

### 4. ONNX-based suggestions (optional)

If present, the app loads:
- `src/models/lstm.onnx`
- `src/models/tokens.json`

Inference helpers live in `src/lib/onnxSuggest.js`. The app still works without the model — the suggest panel will show an error instead.

## Routes

Defined in `src/App.jsx`.

**Practice:**
- `/practice` → `/practice/questions` → `/practice/editor/:dbName?challenge=<id>`

**Sandbox:**
- `/sandbox` → `/sandbox/upload` → `/sandbox/queries/:dbName` → `/sandbox/editor/:dbName?query=<id>&queryName=<name>`

**Viewers:**
- `/practice/database/:dbName` — single table preview
- `/practice/db/:dbName` — relational browser
- `/sandbox/database/:dbName` — single uploaded table preview
- `/sandbox/db/:dbName` — multi-table browser

## Datasets (Practice Mode)

Practice datasets are static assets under `public/datasets/`.

Example relational dataset:
- `public/datasets/UniversityEnrollmentDB/schema.sql`
- `public/datasets/UniversityEnrollmentDB/seed.sql`
- `public/datasets/UniversityEnrollmentDB/description.md`

## Local SQLite Helper (Optional)

A helper script can build a local SQLite `.db` file from the relational dataset SQL scripts:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sqlite-reset-universityenrollment.ps1
```

This creates `UniversityEnrollment.db` in the repo root (ignored by git).

## Troubleshooting

### "I uploaded tables but don't see them"

1. Open the sandbox queries page for your DB name: `/sandbox/queries/<dbName>`.
2. Create or open a query, then click **Execute** in the editor to run the generated SQL.
3. If you uploaded multiple tables, use `/sandbox/db/<dbName>` to confirm the inferred table names.

### Clearing uploads

Sandbox has a **Delete mode** to remove uploaded DBs stored in IndexedDB.