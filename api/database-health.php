<?php

declare(strict_types=1);

header('Content-Type: application/json');

require_once dirname(__DIR__) . DIRECTORY_SEPARATOR
    . 'database' . DIRECTORY_SEPARATOR
    . 'config' . DIRECTORY_SEPARATOR
    . 'Database.php';

try {
    http_response_code(200);
    echo json_encode(Database::test(), JSON_UNESCAPED_SLASHES);
} catch (Throwable $exception) {
    http_response_code(503);
    echo json_encode([
        'connected' => false,
        'error' => $exception->getMessage(),
    ], JSON_UNESCAPED_SLASHES);
}
