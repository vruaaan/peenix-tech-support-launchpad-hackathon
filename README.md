# SQLEAZY

SQLEAZY is a visual SQL learning app. Users build SQL queries with Blockly blocks, execute them against an in-browser DuckDB database, and get guided practice feedback without needing a backend.

---

## Features
1. **Practice mode** with tutorial, beginner, intermediate, and advanced question sets
  - Answer checking by normalized SQL match and expected result comparison
2. **Sandbox mode** for uploading CSV, XLS, and XLSX files as local browser databases
  - Saved sandbox queries and per-question workspace autosave
3. **Blockly-based SQL builder** with parameterized query generation
  - In-browser SQL execution through DuckDB-Wasm
4. **Optional ONNX-powered block suggestions** with LSTM, transformer, and automatic routing modes
5. **Settings** for clearing local cache, selecting theme, and choosing suggestion model behavior

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| UI | React, Vite, Tailwind CSS |
| Routing | `react-router-dom` |
| Visual query builder | Google Blockly |
| SQL execution | `@duckdb/duckdb-wasm` |
| Browser persistence | IndexedDB and `localStorage` |
| File parsing | `xlsx` for Excel import |
| Suggestions | `onnxruntime-web` with local ONNX models |
| Deployment | Vercel SPA rewrite |

---

## Getting Started

**Install dependencies**

```bash
npm install
```

**Run the development server**

```bash
npm run dev
```

**Build and preview production output**

```bash
npm run build
npm run preview
```

**Lint**

```bash
npm run lint
```

---

## App Structure

```text
src/
  App.jsx                    Route definitions
  components/BlockEditor.jsx Blockly workspace, toolbox, autosave, SQL updates
  blocks/sqlBlocks.js        Custom SQL blocks and SQL generator
  blocks/blockTooltips.js    Block labels and help text
  pages/                     Main app screens
  db/                        DuckDB loading, uploads, saved sandbox queries
  lib/                       Suggestions, themes, practice progress
  challenges/                Practice levels and questions
  models/                    ONNX models and token vocabulary
public/datasets/             Built-in practice datasets
scripts/                     Optional local helper scripts
```

---

## Routes

Defined in `src/App.jsx`.

| Route | Screen |
| --- | --- |
| `/` | Home |
| `/settings` | Settings |
| `/practice` | Practice landing |
| `/practice/questions` | Practice level/question list |
| `/practice/editor/:dbName?challenge=<id>` | Practice editor |
| `/sandbox` | Sandbox landing |
| `/sandbox/upload` | Upload local files as a sandbox DB |
| `/sandbox/queries/:dbName` | Saved query list for an uploaded DB |
| `/sandbox/editor/:dbName?query=<id>&queryName=<name>` | Sandbox editor |
| `/editor/:dbName` | Alternate editor route |
| `/practice/database/:dbName` | Single practice CSV viewer |
| `/practice/db/:dbName` | Practice relational DB viewer |
| `/sandbox/database/:dbName` | Single uploaded table viewer |
| `/sandbox/db/:dbName` | Multi-table uploaded DB viewer |

---

## Block–SQL Integration

The Blockly workspace is created in `src/components/BlockEditor.jsx`. The block definitions and SQL generator live in `src/blocks/sqlBlocks.js`.

On each non-UI Blockly change, the editor generates:

| Output | Description |
| --- | --- |
| `sql` | Executable SQL with `?` placeholders |
| `params` | Ordered parameter values |
| `displaySql` | Display-only SQL with parameters rendered as literals |

---

## Data Loading

DuckDB is initialized once in `src/db/duckdb.js` and reused through `getDuckDb()`.

| Context | Loader | Behavior |
| --- | --- | --- |
| Practice CSV | `ensureCsvLoaded` | Fetches `/datasets/<file>` and creates a DuckDB table with `read_csv_auto(...)` |
| Practice relational DB | `ensureRelationalLoaded` | Fetches `schema.sql` and `seed.sql`, recreates tables, and loads seed data |
| Sandbox uploads | `ensureUploadedDbLoaded` | Rehydrates uploaded table bytes from IndexedDB and loads them into DuckDB |
| Fresh upload | `loadCsvFileAsTable` / `loadXlsxFileAsTable` | Creates DuckDB tables immediately and persists the original file bytes |

Uploaded table names are sanitized into SQL identifiers by replacing unsupported characters with underscores and prefixing names that start with digits.

---

## Practice Mode (`src/challenges/`)

**100+ questions** tiered across five difficulty levels:

| Level | Dataset | Focus | Questions |
| --- | --- | --- | --- |
| Tutorial | `cefest.csv` | Core block workflow | 22 |
| Level 1 | `cefest.csv` | Single-table basics | 28 |
| Level 2 | `cefest.csv` | Subqueries | 20 |
| Level 3 | `UniversityEnrollmentDB` | Joins and subqueries | 30 |
| Level 4 | `UniversityEnrollmentDB` | Advanced joins and subqueries | 10 |

The practice editor checks answers in two layers:

1. Compares normalized generated SQL against the question's answer SQL.
2. If the SQL text does not match, runs the answer query and compares the user's result columns and rows against the expected result.

- Expected results unlock after **three attempts**; the suggested answer unlocks after **five attempts** (unless the question is already completed).
- Progress is stored in `localStorage` under `sqleazy:practiceProgress:v1`.

---

## Sandbox Mode

Sandbox upload supports `.csv`, `.xlsx`, and `.xls` files. A sandbox database can contain one or more uploaded files, with each file becoming a table.

- Uploaded database metadata and file bytes are stored in **IndexedDB** through `src/db/uploadStore.js`.
- Saved sandbox query metadata is stored in **`localStorage`** through `src/db/queryStore.js`.

The sandbox editor can open uploaded databases, build queries with Blockly, execute them in DuckDB, and persist each query workspace separately.

---

## Browser Storage

| Data | Location |
| --- | --- |
| Uploaded databases and table bytes | IndexedDB database `sqleazy_uploads` |
| Saved sandbox query list | `localStorage` key `sqleazy:sandbox-queries` |
| Blockly workspace autosave | `localStorage` keys beginning with `sqleazy:blockly:` |
| Practice progress | `localStorage` key `sqleazy:practiceProgress:v1` |
| Theme preference | `localStorage` key `sqleazy:theme:v1` |
| Suggestion mode | `localStorage` key `sqleazy:suggestMode:v1` |

The Settings page can clear Blockly workspaces, practice progress, and saved sandbox query metadata. It does **not** delete uploaded databases from IndexedDB.

---

## ONNX Suggestions

Suggestions are implemented in `src/lib/onnxSuggest.js` and surfaced in the sandbox editor AI panel.

The app expects these local model files:

```text
src/models/lstm.onnx
src/models/transformer.onnx
src/models/tokens.json
```

`tokens.json` must start with:

```json
["<PAD>", "<SOS>", "<EOS>", "<CURSOR>"]
```

The model runner encodes the current SQL into training tokens, runs next-token inference, converts logits to probabilities, takes the top 5 suggestions, and maps valid tokens back into Blockly block types.

### Suggestion Modes

Configured in Settings and stored under `sqleazy:suggestMode:v1`.

| Mode | Behavior |
| --- | --- |
| Low Effort | Always tries the LSTM |
| Optimised | Uses routing heuristics, confidence margin, and grammar checks |
| High Effort | Tries the transformer first and falls back to LSTM |

### Optimised Routing

In optimised mode, the app first analyzes query complexity. It routes to the **transformer** when any of the following are true:

- Encoded token count is greater than 40.
- There are at least two subqueries.
- Parentheses are nested at least four levels deep.
- There are at least two joins.
- The query contains a derived table like `FROM (SELECT ...)` or `JOIN (SELECT ...)`.
- The query uses `EXISTS`.
- The query appears to contain a nested aggregate subquery.

If the query is considered simple, the app runs the **LSTM** first. The LSTM is considered confident when the probability margin between its first and second suggestions is at least `0.1`.

If the LSTM is not confident, the app checks whether the top three suggestions are grammar-valid. If all three are invalid, it reroutes to the transformer. If the transformer is unavailable, it falls back to the LSTM output.

### Grammar Guard

The grammar check is hardcoded rule logic, not a learned model. It validates that a suggested token:

- Maps to an available Blockly block.
- Fits the expected SQL clause order.
- Does not duplicate non-repeatable clauses.
- Respects rules such as `HAVING` requiring `GROUP BY`, `OFFSET` requiring `LIMIT`, and `ON` requiring `JOIN`.
- Appears in a sensible expression context, such as `TABLE` after `FROM`/`JOIN`, `ASC`/`DESC` after `ORDER BY`, and operators inside condition clauses.

---

## Built-In Datasets

Practice datasets are static assets under `public/datasets/`.

Current datasets include:

```text
public/datasets/cefest.csv
public/datasets/UniversityEnrollmentDB/schema.sql
public/datasets/UniversityEnrollmentDB/seed.sql
public/datasets/UniversityEnrollmentDB/description.md
```

---

## Optional SQLite Helper

The helper script can build a local SQLite database from the relational practice dataset:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/sqlite-reset-universityenrollment.ps1
```

This creates `UniversityEnrollment.db` in the repo root. It is intended as a local helper artifact, not part of the browser app runtime.

---

## Troubleshooting

### Uploaded tables do not appear

1. Go to `/sandbox/queries/<dbName>`.
2. Open or create a query.
3. Click **Execute** in the editor so the uploaded database is loaded into DuckDB.
4. For multi-table uploads, use `/sandbox/db/<dbName>` to inspect inferred table names.

### Suggest fails

Check that the model files exist under `src/models/` and are real ONNX binaries, not Git LFS pointer files or missing files served as HTML by the dev server.

### Clear local app state

Use **Settings > Data > Clear Cache** to remove saved Blockly workspaces, practice progress, and saved sandbox query metadata. Use **Sandbox delete mode** to remove uploaded databases from IndexedDB.~