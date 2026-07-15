# SQLEAZY

Visual SQL learning app with two modes:

- **Practice Mode**: guided question bank + datasets.
- **Sandbox Mode**: upload your own tables (CSV / Excel) into an in-browser database and query them with the block editor.

Built with React + Vite and runs entirely in the browser using DuckDB-Wasm for query execution.

## Getting Started

### Install

```bash
npm install
```

### Run dev server

```bash
npm run dev
```

### Build

```bash
npm run build
```

## Project Structure

- `src/pages/Practice.jsx`: practice landing (levels)
- `src/pages/Questions.jsx`: practice question list
- `src/pages/PracticeEditor.jsx`: practice block editor (shows “expected result” after attempts)
- `src/pages/Sandbox.jsx`: sandbox landing (your uploaded DBs)
- `src/pages/UploadDB.jsx`: upload tables into a named sandbox DB
- `src/pages/Editor.jsx`: sandbox block editor + query execution
- `src/pages/CSVViewer.jsx`: CSV/table preview viewer
- `src/pages/DBViewer.jsx`: relational DB/table browser viewer (lists tables + previews rows)
- `src/db/duckdb.js`: DuckDB-Wasm bootstrap + dataset/table loaders
- `src/db/uploadStore.js`: IndexedDB persistence for sandbox uploads
- `src/challenges/challenges.js`: practice levels + questions

## Datasets (Practice Mode)

Practice datasets are served as static assets from `public/datasets/`.

Example relational dataset:

- `public/datasets/UniversityEnrollmentDB/schema.sql`
- `public/datasets/UniversityEnrollmentDB/seed.sql`
- `public/datasets/UniversityEnrollmentDB/description.md`

These are loaded by the browser (DuckDB-Wasm) at runtime.

## Sandbox Uploads (No Backend)

Sandbox mode supports uploading **individual tables** into a single named “database”.

- Each uploaded file becomes a **table** in DuckDB.
- Uploads are **persisted locally** using **IndexedDB** (no backend required).
- When you open `/sandbox/editor/:dbName`, the app rebuilds tables in DuckDB from IndexedDB automatically.

### Supported upload formats

- CSV: `.csv`, `.tsv`, `.txt`
- Excel: `.xlsx`, `.xls` (first sheet only)

### Notes on table names

Table names are sanitized to SQL identifiers:

- non-alphanumeric characters become `_`
- leading digits get prefixed (e.g. `123` → `t_123`)

## Viewers

Sandbox routes:

- `/sandbox/database/:dbName`
  - Uses `CSVViewer` for databases that contain exactly **one** uploaded table.
- `/sandbox/db/:dbName`
  - Uses `DBViewer` for databases that contain **multiple** tables.

Practice routes:

- `/practice/database/:dbName` (CSV preview)
- `/practice/db/:dbName` (relational preview)

## Local SQLite Helper (Optional)

There’s a helper script that can build a local SQLite `.db` file from the relational dataset SQL scripts.

SQL scripts live under:

- `public/datasets/UniversityEnrollmentDB/schema.sql`
- `public/datasets/UniversityEnrollmentDB/seed.sql`

Reset/create SQLite database (requires `sqlite3` on your PATH):

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sqlite-reset-universityenrollment.ps1
```

This creates `UniversityEnrollment.db` in the repo root (ignored by git).

## Troubleshooting

### “I uploaded tables but don’t see them”

- Make sure you’re opening the sandbox editor for your DB name: `/sandbox/editor/<dbName>`
- In the editor, click **Execute Query** to run the generated SQL and display results.
- If you uploaded multiple tables, use `DBViewer` to confirm the table names (left “Tables” list).

### Clearing uploads

Sandbox has a Delete mode (checkbox select) to remove uploaded DBs stored in IndexedDB.

