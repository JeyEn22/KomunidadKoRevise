<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

use KomunidadKo\Security\OwnerActivationService;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function ownerActivationRespond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

try {
    $service = new OwnerActivationService(Database::connection());
    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET' && $action === 'inspect') {
        $token = is_string($_GET['token'] ?? null) ? $_GET['token'] : '';
        $owner = $service->inspect($token);
        if ($owner === null) {
            ownerActivationRespond(404, ['error' => 'This activation link is invalid or has expired.']);
        }
        ownerActivationRespond(200, ['owner' => $owner]);
    }

    if ($method === 'POST' && $action === 'activate') {
        $body = json_decode((string) file_get_contents('php://input'), true);
        if (!is_array($body)) {
            ownerActivationRespond(400, ['error' => 'The request body must be valid JSON.']);
        }
        $token = is_string($body['token'] ?? null) ? $body['token'] : '';
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        $confirmation = is_string($body['password_confirmation'] ?? null)
            ? $body['password_confirmation']
            : '';
        if (!hash_equals($password, $confirmation)) {
            ownerActivationRespond(422, ['error' => 'The passwords do not match.']);
        }

        $service->activate($token, $password);
        ownerActivationRespond(200, [
            'message' => 'Your account is active. You can now sign in.',
            'login_url' => '../account/',
        ]);
    }

    ownerActivationRespond(
        $method === 'GET' || $method === 'POST' ? 404 : 405,
        ['error' => 'The requested activation action was not found.']
    );
} catch (InvalidArgumentException $exception) {
    ownerActivationRespond(422, ['error' => $exception->getMessage()]);
} catch (Throwable $exception) {
    error_log('KomunidadKo owner activation failed: ' . $exception->getMessage());
    ownerActivationRespond(500, ['error' => 'Account activation is temporarily unavailable.']);
}
