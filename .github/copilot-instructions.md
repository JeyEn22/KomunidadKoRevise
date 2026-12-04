# KomunidadKo PostgreSQL Context

- The active project database is `komunidadko`.
- The application database uses PostgreSQL at `127.0.0.1:5432`.
- Do not commit, print, or hard-code database passwords.
- Use `psql -h 127.0.0.1 -p 5432 -U postgres -d komunidadko` for local inspection.
- Before schema changes, inspect `komunidadko` and report the existing tables.
- Do not destructively change the database without explicit confirmation.
- Preserve the legacy database on port 3306 until its data has been migrated and verified.
- The project uses plain PHP/PDO; do not assume Laravel or generate Artisan migrations.
