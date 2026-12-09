<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

$migrationDirectory = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'migrations';
$migrationFiles = glob($migrationDirectory . DIRECTORY_SEPARATOR . '*.sql');

if ($migrationFiles === false || $migrationFiles === []) {
    throw new RuntimeException('No SQL migration files were found.');
}

sort($migrationFiles, SORT_STRING);
$pdo = Database::connection();
$ledgerExists = $pdo->query("SELECT to_regclass('public.schema_migrations')")->fetchColumn();

if ($ledgerExists === false || $ledgerExists === null) {
    throw new RuntimeException(
        'The existing KomunidadKo schema_migrations table is missing. '
        . 'This incremental runner will not initialize an empty database.'
    );
}

$requiredTables = [
    'audit_logs',
    'owner_registration_batches',
    'subdivision_application_details',
    'subdivision_application_documents',
    'subdivision_application_events',
    'subdivision_applications',
];
$tableCheck = $pdo->prepare(
    'SELECT COUNT(*) FROM information_schema.tables
     WHERE table_schema = current_schema() AND table_type = :table_type
       AND table_name = ANY(CAST(:table_names AS text[]))'
);
$tableCheck->execute([
    'table_type' => 'BASE TABLE',
    'table_names' => '{' . implode(',', $requiredTables) . '}',
]);

if ((int) $tableCheck->fetchColumn() !== count($requiredTables)) {
    throw new RuntimeException(
        'The current KomunidadKo onboarding schema is incomplete. '
        . 'Restore its baseline before applying incremental migrations.'
    );
}

$appliedCheck = $pdo->prepare('SELECT 1 FROM schema_migrations WHERE version = :version');
$recordMigration = $pdo->prepare('INSERT INTO schema_migrations (version) VALUES (:version)');

foreach ($migrationFiles as $migrationFile) {
    $version = pathinfo($migrationFile, PATHINFO_FILENAME);

    if (!preg_match('/^\d{3}_[a-z0-9_]+$/', $version)) {
        throw new RuntimeException('Invalid migration filename: ' . basename($migrationFile));
    }

    $appliedCheck->execute(['version' => $version]);
    if ($appliedCheck->fetchColumn() !== false) {
        echo 'Skipped already-applied migration: ' . $version . PHP_EOL;
        continue;
    }

    // Older Neon deployments applied the location/onboarding schema manually
    // before it was added to schema_migrations. Reconcile that known state so
    // migration 005 does not try to recreate tables that already exist.
    if ($version === '005_owner_registration_application_support') {
        $legacyLocationSchema = $pdo->query(
            "SELECT to_regclass('public.ph_regions')"
        )->fetchColumn();

        if ($legacyLocationSchema !== false && $legacyLocationSchema !== null) {
            $recordMigration->execute(['version' => $version]);
            echo 'Recorded existing legacy schema as applied: ' . $version . PHP_EOL;
            continue;
        }
    }

    $sql = file_get_contents($migrationFile);
    if ($sql === false || trim($sql) === '') {
        throw new RuntimeException('Migration file is empty or unreadable: ' . basename($migrationFile));
    }

    $pdo->beginTransaction();
    try {
        $pdo->exec($sql);
        $recordMigration->execute(['version' => $version]);
        $pdo->commit();
    } catch (Throwable $error) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }

        throw new RuntimeException('Migration failed: ' . $version, 0, $error);
    }

    echo 'Applied migration: ' . $version . PHP_EOL;
}

echo 'Database migrations are up to date.' . PHP_EOL;
