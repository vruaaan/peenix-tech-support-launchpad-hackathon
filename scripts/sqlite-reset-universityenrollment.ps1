param(
  [string]$DbPath = "UniversityEnrollment.db"
)

$ErrorActionPreference = "Stop"

$sqlite = Get-Command sqlite3 -ErrorAction SilentlyContinue
if (-not $sqlite) {
  throw "sqlite3 is not installed or not on PATH. Install SQLite tools (sqlite3 CLI) and retry."
}

$schema = "public/datasets/UniversityEnrollmentDB/schema.sql"
$seed = "public/datasets/UniversityEnrollmentDB/seed.sql"

if (!(Test-Path $schema)) { throw "Missing schema script: $schema" }
if (!(Test-Path $seed)) { throw "Missing dataset seed: $seed" }

New-Item -ItemType Directory -Force -Path (Split-Path -Parent $DbPath) | Out-Null

if (Test-Path $DbPath) { Remove-Item -LiteralPath $DbPath -Force }

sqlite3 $DbPath ".read $schema"
sqlite3 $DbPath ".read $seed"

Write-Host "Created $DbPath from $schema + $seed."
