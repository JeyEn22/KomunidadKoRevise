# KomunidadKo Database Context

- The active project database is `komunidadko`.
- The local MySQL connection is `127.0.0.1:3306`.
- The local database user is `root`.
- Do not commit, print, or hard-code database passwords.
- For local database commands, use the XAMPP client:
  `C:\xampp\mysql\bin\mysql.exe -h 127.0.0.1 -P 3306 -u root -p`
- Before schema changes, inspect `komunidadko` and report the existing tables.
- Do not destructively change the database without explicit confirmation.
- Treat `Database.txt` in the user's Downloads folder as the database specification for generated Laravel migrations and seeders.
- The local server reports MySQL 5.0.24a; target migrations should still follow MySQL 8.0+ syntax and must not be applied locally until compatibility is confirmed.
