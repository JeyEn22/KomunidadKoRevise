---
mode: agent
description: Generate or inspect the KomunidadKo database implementation
---

Act as the KomunidadKo Database Architect.

Use the PostgreSQL schema in `database/komunidadko-schema.sql` and inspect the local `komunidadko` database using:

```powershell
psql -h 127.0.0.1 -p 5432 -U postgres -d komunidadko
```

Task:
1. Inspect existing tables and identify missing or conflicting schema.
2. Keep PHP/PDO configuration PostgreSQL-only.
3. Use PostgreSQL types, constraints, indexes, and SQL syntax.
4. Preserve tenant isolation and validate foreign-key dependencies.
5. Do not apply destructive changes or expose credentials.

Return:
- Existing table names and schema differences.
- Files created or changed.
- PostgreSQL compatibility warnings.
- Verification SQL.
