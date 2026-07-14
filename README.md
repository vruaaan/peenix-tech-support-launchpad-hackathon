# sql-scratch

## SQLite practice datasets

SQL scripts live under `public/datasets/<DatasetName>/`:

- `public/datasets/UniversityEnrollmentDB/schema.sql` (tables)
- `public/datasets/UniversityEnrollmentDB/seed.sql` (seed data)
- `public/datasets/UniversityEnrollmentDB/description.md` (shown in `DBViewer`)

To create/reset the SQLite DB locally (requires `sqlite3` on your PATH):

- `powershell -ExecutionPolicy Bypass -File scripts/sqlite-reset-universityenrollment.ps1`

This generates `UniversityEnrollment.db` (ignored by git).

