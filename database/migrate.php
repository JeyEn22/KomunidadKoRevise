<?php

declare(strict_types=1);

require_once __DIR__ . DIRECTORY_SEPARATOR . 'config' . DIRECTORY_SEPARATOR . 'Database.php';

function migrationTableNames(PDO $pdo): array
{
    $statement = $pdo->query(
        "SELECT table_name FROM information_schema.tables
         WHERE table_schema = current_schema() AND table_type = 'BASE TABLE'"
    );

    return $statement->fetchAll(PDO::FETCH_COLUMN);
}

function recordMigration(PDO $pdo, string $version): void
{
    $statement = $pdo->prepare(
        'INSERT INTO schema_migrations (version) VALUES (:version) ON CONFLICT (version) DO NOTHING'
    );
    $statement->execute(['version' => $version]);
}

try {
    if (PHP_SAPI === 'cli') {
        $directUrl = Database::env('DATABASE_URL_UNPOOLED');
        if ($directUrl !== null && $directUrl !== '') {
            putenv('DATABASE_URL=' . $directUrl);
        }
    }

    $pdo = Database::connection();
    $tables = migrationTableNames($pdo);
    $baselineTables = ['tenants', 'hoa_modules', 'tenant_modules', 'users'];
    $hasBaseline = count(array_intersect($baselineTables, $tables)) === count($baselineTables);

    if (!$hasBaseline && $tables !== []) {
        throw new RuntimeException(
            'The selected schema is not empty and the KomunidadKo baseline tables are incomplete. No schema changes were applied.'
        );
    }

    $pdo->beginTransaction();
    $pdo->exec(
        'CREATE TABLE IF NOT EXISTS schema_migrations (
            version VARCHAR(255) PRIMARY KEY,
            applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        )'
    );

    if (!$hasBaseline) {
        $baselinePath = __DIR__ . DIRECTORY_SEPARATOR . 'komunidadko-schema.sql';
        $baseline = file_get_contents($baselinePath);
        if ($baseline === false) {
            throw new RuntimeException('Unable to read the KomunidadKo baseline schema.');
        }
        $pdo->exec($baseline);
    }

    recordMigration($pdo, '000_komunidadko_baseline');
    $pdo->commit();

    $migrationFiles = glob(__DIR__ . DIRECTORY_SEPARATOR . 'migrations' . DIRECTORY_SEPARATOR . '*.sql');
    if ($migrationFiles === false) {
        throw new RuntimeException('Unable to discover database migrations.');
    }
    sort($migrationFiles, SORT_STRING);

    $applied = 0;
    foreach ($migrationFiles as $migrationPath) {
        $version = basename($migrationPath, '.sql');
        $statement = $pdo->prepare('SELECT 1 FROM schema_migrations WHERE version = :version');
        $statement->execute(['version' => $version]);
        if ($statement->fetchColumn() !== false) {
            continue;
        }

        $migration = file_get_contents($migrationPath);
        if ($migration === false) {
            throw new RuntimeException('Unable to read migration ' . $version . '.');
        }

        $pdo->beginTransaction();
        $pdo->exec($migration);
        recordMigration($pdo, $version);
        $pdo->commit();
        $applied++;
    }

    printf("Database ready. Applied %d migration(s).\n", $applied);
} catch (Throwable $exception) {
    if (isset($pdo) && $pdo instanceof PDO && $pdo->inTransaction()) {
        $pdo->rollBack();
    }

    fwrite(STDERR, 'Database migration failed: ' . $exception->getMessage() . PHP_EOL);
    exit(1);
}
