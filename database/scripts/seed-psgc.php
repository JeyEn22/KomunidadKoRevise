<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

$seedFile = dirname(__DIR__) . DIRECTORY_SEPARATOR
    . 'seeds' . DIRECTORY_SEPARATOR . 'ph_locations.sql';
if (!is_readable($seedFile)) {
    throw new RuntimeException('The PSGC seed file is missing or unreadable.');
}

$pdo = Database::connection();
$requiredTables = ['ph_regions', 'ph_provinces', 'ph_cities', 'ph_barangays'];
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
    throw new RuntimeException('Run database/scripts/migrate.php before loading the PSGC seed.');
}

$sql = file_get_contents($seedFile);
if ($sql === false || trim($sql) === '') {
    throw new RuntimeException('The PSGC seed file is empty or unreadable.');
}

$constraints = [
    'subdivision_application_details_region_fk',
    'subdivision_application_details_province_region_fk',
    'subdivision_application_details_city_region_fk',
    'subdivision_application_details_city_province_fk',
    'subdivision_application_details_barangay_city_fk',
];

$pdo->beginTransaction();
try {
    $pdo->exec($sql);

    foreach ($constraints as $constraint) {
        $pdo->exec(
            'ALTER TABLE subdivision_application_details VALIDATE CONSTRAINT '
            . '"' . str_replace('"', '""', $constraint) . '"'
        );
    }

    $counts = [];
    foreach ($requiredTables as $table) {
        $counts[$table] = (int) $pdo->query('SELECT COUNT(*) FROM ' . $table)->fetchColumn();
    }

    $pdo->commit();
} catch (Throwable $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    throw new RuntimeException('PSGC seed failed.', 0, $error);
}

foreach ($counts as $table => $count) {
    echo $table . ': ' . $count . PHP_EOL;
}

echo 'PSGC seed loaded and location constraints validated.' . PHP_EOL;
