<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

use KomunidadKo\Security\AdminAuth;
use KomunidadKo\Security\PrivateDocumentStorage;

try {
    if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
        http_response_code(405);
        exit;
    }

    $pdo = Database::connection();
    $auth = new AdminAuth($pdo);
    $auth->startSession();
    if ($auth->currentAdmin() === null) {
        http_response_code(401);
        exit;
    }

    $documentId = filter_var($_GET['id'] ?? null, FILTER_VALIDATE_INT);
    if ($documentId === false || $documentId === null || $documentId < 1) {
        http_response_code(404);
        exit;
    }

    $statement = $pdo->prepare(
        'SELECT original_filename, storage_key, content_type, file_size, sha256
         FROM subdivision_application_documents
         WHERE id = :id'
    );
    $statement->execute(['id' => $documentId]);
    $document = $statement->fetch();
    if (!is_array($document)) {
        http_response_code(404);
        exit;
    }

    $projectRoot = dirname(__DIR__, 2);
    $contentType = $document['content_type'];
    if (!in_array($contentType, ['application/pdf', 'image/jpeg', 'image/png'], true)) {
        http_response_code(415);
        exit;
    }

    $root = PrivateDocumentStorage::rootPath($projectRoot);
    $candidate = PrivateDocumentStorage::resolvePath($root, (string) $document['storage_key']);
    $plaintext = PrivateDocumentStorage::fromEnvironment()->decryptFile($candidate);
    $expectedHash = (string) $document['sha256'];
    if (
        strlen($plaintext) !== (int) $document['file_size']
        || preg_match('/\A[a-f0-9]{64}\z/', $expectedHash) !== 1
        || !hash_equals($expectedHash, hash('sha256', $plaintext))
    ) {
        throw new RuntimeException('Private document integrity verification failed.');
    }

    $filename = str_replace(["\r", "\n"], '', (string) $document['original_filename']);
    header('Content-Type: ' . $contentType);
    header('Content-Disposition: attachment; filename*=UTF-8\'\'' . rawurlencode($filename));
    header('Content-Length: ' . strlen($plaintext));
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: private, no-store');
    echo $plaintext;
} catch (Throwable $exception) {
    error_log('KomunidadKo admin document download failed: ' . $exception->getMessage());
    http_response_code(500);
}
