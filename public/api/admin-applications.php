<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

use KomunidadKo\Registration\OwnerApplicationReviewDeliveryException;
use KomunidadKo\Registration\OwnerApplicationReviewService;
use KomunidadKo\Registration\RegistrationMailer;
use KomunidadKo\Security\AdminAuth;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function adminApplicationsRespond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function adminApplicationsBody(): array
{
    $body = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($body)) {
        adminApplicationsRespond(400, ['error' => 'The request body must be valid JSON.']);
    }

    return $body;
}

try {
    $pdo = Database::connection();
    $auth = new AdminAuth($pdo);
    $auth->startSession();
    $admin = $auth->currentAdmin();
    if ($admin === null) {
        adminApplicationsRespond(401, ['error' => 'Sign in as an administrator to continue.']);
    }

    $service = new OwnerApplicationReviewService($pdo, new RegistrationMailer());
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method === 'GET' && ($_GET['action'] ?? '') === 'list') {
        $page = filter_var($_GET['page'] ?? '1', FILTER_VALIDATE_INT);
        if ($page === false || $page === null || $page < 1 || $page > 10000) {
            adminApplicationsRespond(422, ['error' => 'Choose a valid registration page.']);
        }
        adminApplicationsRespond(200, $service->list($page));
    }
    if ($method !== 'POST') {
        adminApplicationsRespond(405, ['error' => 'This method is not supported.']);
    }

    $body = adminApplicationsBody();
    $csrfToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($body['csrf_token'] ?? null);
    if (!$auth->verifyCsrfToken(is_string($csrfToken) ? $csrfToken : null)) {
        adminApplicationsRespond(403, ['error' => 'Your secure session expired. Refresh the page and try again.']);
    }

    $action = $body['action'] ?? '';
    if ($action === 'review') {
        $applicationId = filter_var($body['application_id'] ?? null, FILTER_VALIDATE_INT);
        if ($applicationId === false || $applicationId === null || $applicationId < 1) {
            adminApplicationsRespond(422, ['error' => 'Choose a valid subdivision application.']);
        }
        $decision = is_string($body['decision'] ?? null) ? $body['decision'] : '';
        $notes = is_string($body['notes'] ?? null) ? trim($body['notes']) : '';
        $actorIp = filter_var($_SERVER['REMOTE_ADDR'] ?? null, FILTER_VALIDATE_IP) !== false
            ? $_SERVER['REMOTE_ADDR']
            : null;
        $result = $service->review(
            (int) $applicationId,
            (int) $admin['id'],
            (string) $admin['email'],
            $decision,
            $notes,
            $actorIp,
            (string) ($_SERVER['HTTP_USER_AGENT'] ?? '')
        );
        adminApplicationsRespond(200, $result);
    }

    if ($action === 'resend_activation') {
        $batchId = filter_var($body['batch_id'] ?? null, FILTER_VALIDATE_INT);
        if ($batchId === false || $batchId === null || $batchId < 1) {
            adminApplicationsRespond(422, ['error' => 'Choose a valid registration.']);
        }
        adminApplicationsRespond(200, $service->resendActivation((int) $batchId));
    }

    adminApplicationsRespond(404, ['error' => 'The requested review action was not found.']);
} catch (InvalidArgumentException $exception) {
    adminApplicationsRespond(422, ['error' => $exception->getMessage()]);
} catch (OwnerApplicationReviewDeliveryException $exception) {
    adminApplicationsRespond(503, [
        'error' => $exception->getMessage(),
        'state_changed' => true,
    ]);
} catch (Throwable $exception) {
    error_log('KomunidadKo admin application review failed: ' . $exception->getMessage());
    adminApplicationsRespond(500, ['error' => 'The review request could not be completed.']);
}
