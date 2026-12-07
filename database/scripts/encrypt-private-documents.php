<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

use KomunidadKo\Security\PrivateDocumentStorage;

try {
    $apply = in_array('--apply', $argv, true);
    $storage = PrivateDocumentStorage::fromEnvironment();
    $root = PrivateDocumentStorage::rootPath(dirname(__DIR__, 2));
    $statement = Database::connection()->query(
        'SELECT storage_key FROM subdivision_application_documents ORDER BY id'
    );
    $storageKeys = $statement->fetchAll(PDO::FETCH_COLUMN);
    $encrypted = 0;
    $alreadyEncrypted = 0;

    foreach ($storageKeys as $storageKey) {
        $path = PrivateDocumentStorage::resolvePath($root, (string) $storageKey);
        if (!$apply) {
            $alreadyEncrypted += (int) str_starts_with(
                (string) file_get_contents($path),
                "KKDOC1\0"
            );
            continue;
        }

        if ($storage->encryptExistingFileInPlace($path)) {
            $encrypted++;
        } else {
            $alreadyEncrypted++;
        }
    }

    if ($apply) {
        echo "Encrypted {$encrypted} document(s); {$alreadyEncrypted} were already encrypted." . PHP_EOL;
    } else {
        echo 'Dry run: ' . count($storageKeys)
            . ' document record(s) found; ' . $alreadyEncrypted
            . ' already encrypted. Run with --apply to encrypt plaintext files.' . PHP_EOL;
    }
} catch (Throwable $exception) {
    fwrite(STDERR, 'Private document encryption failed: ' . $exception->getMessage() . PHP_EOL);
    exit(1);
}
