<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

use KomunidadKo\Registration\RegistrationMailer;
use KomunidadKo\Registration\MailDeliveryException;
use KomunidadKo\Security\AdminAuth;
use KomunidadKo\Security\AdminLoginOtpService;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function adminAuthRespond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function adminAuthBody(): array
{
    $body = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($body)) {
        adminAuthRespond(400, ['error' => 'The request body must be valid JSON.']);
    }

    return $body;
}

try {
    $pdo = Database::connection();
    $auth = new AdminAuth($pdo);
    $auth->startSession();
    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET' && in_array($action, ['csrf', 'status'], true)) {
        adminAuthRespond(200, [
            'csrf_token' => $auth->csrfToken(),
            'admin' => $auth->currentAdmin(),
        ]);
    }

    if ($method !== 'POST') {
        adminAuthRespond(405, ['error' => 'This method is not supported.']);
    }

    $body = adminAuthBody();
    $csrfToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($body['csrf_token'] ?? null);
    if (!$auth->verifyCsrfToken(is_string($csrfToken) ? $csrfToken : null)) {
        adminAuthRespond(403, ['error' => 'Your secure session expired. Refresh the page and try again.']);
    }

    if ($action === 'login') {
        $email = is_string($body['email'] ?? null) ? trim($body['email']) : '';
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        if (
            $email === ''
            || strlen($email) > 254
            || filter_var($email, FILTER_VALIDATE_EMAIL) === false
            || $password === ''
            || strlen($password) > 1024
        ) {
            adminAuthRespond(422, ['error' => 'Enter a valid email address and password.']);
        }

        $ipAddress = $_SERVER['REMOTE_ADDR'] ?? '';
        $ipAddress = is_string($ipAddress) ? $ipAddress : '';
        if ($auth->isLoginRateLimited($email, $ipAddress)) {
            adminAuthRespond(429, ['error' => 'Too many sign-in attempts. Wait 15 minutes and try again.']);
        }

        $userId = $auth->authenticateCredentials($email, $password);
        if ($userId === null) {
            $auth->recordFailedLogin($email, $ipAddress);
            adminAuthRespond(401, ['error' => 'The email or password is incorrect.']);
        }

        $auth->beginLoginChallenge($userId);
        $otpService = new AdminLoginOtpService($pdo, new RegistrationMailer());
        try {
            $recipient = $otpService->issue($userId, $auth->loginChallengeSessionHash());
        } catch (MailDeliveryException $exception) {
            $auth->cancelLoginChallenge();
            adminAuthRespond(503, ['error' => $exception->getMessage()]);
        } catch (Throwable $exception) {
            if ($exception instanceof InvalidArgumentException) {
                adminAuthRespond(429, [
                    'error' => $exception->getMessage(),
                    'pending' => true,
                    'resend_wait_seconds' => $otpService->resendWaitSeconds($userId),
                    'csrf_token' => $auth->csrfToken(),
                ]);
            }
            $auth->cancelLoginChallenge();
            throw $exception;
        }

        adminAuthRespond(200, [
            'pending' => true,
            'message' => 'A sign-in code was sent to ' . $recipient . '.',
            'resend_wait_seconds' => $otpService->resendWaitSeconds($userId),
            'csrf_token' => $auth->csrfToken(),
        ]);
    }

    if ($action === 'resend') {
        $userId = $auth->pendingLoginUserId();
        if ($userId === null) {
            adminAuthRespond(401, ['error' => 'Start signing in again to request a code.']);
        }
        $otpService = new AdminLoginOtpService($pdo, new RegistrationMailer());
        try {
            $recipient = $otpService->issue($userId, $auth->loginChallengeSessionHash());
        } catch (MailDeliveryException $exception) {
            adminAuthRespond(503, [
                'error' => $exception->getMessage(),
                'pending' => true,
                'resend_wait_seconds' => $otpService->resendWaitSeconds($userId),
                'csrf_token' => $auth->csrfToken(),
            ]);
        } catch (InvalidArgumentException $exception) {
            adminAuthRespond(429, [
                'error' => $exception->getMessage(),
                'resend_wait_seconds' => $otpService->resendWaitSeconds($userId),
                'csrf_token' => $auth->csrfToken(),
            ]);
        }

        adminAuthRespond(200, [
            'message' => 'A new sign-in code was sent to ' . $recipient . '.',
            'resend_wait_seconds' => $otpService->resendWaitSeconds($userId),
            'csrf_token' => $auth->csrfToken(),
        ]);
    }

    if ($action === 'verify') {
        $userId = $auth->pendingLoginUserId();
        if ($userId === null) {
            adminAuthRespond(401, ['error' => 'Your sign-in challenge expired. Sign in again.']);
        }
        $code = is_string($body['code'] ?? null) ? trim($body['code']) : '';
        $otpService = new AdminLoginOtpService($pdo, new RegistrationMailer());
        try {
            $otpService->verify($userId, $auth->loginChallengeSessionHash(), $code);
        } catch (InvalidArgumentException $exception) {
            adminAuthRespond(422, ['error' => $exception->getMessage()]);
        }
        $auth->completeLogin($userId);
        adminAuthRespond(200, [
            'admin' => $auth->currentAdmin(),
            'csrf_token' => $auth->csrfToken(),
        ]);
    }

    if ($action === 'logout') {
        $auth->logout();
        adminAuthRespond(200, ['logged_out' => true]);
    }

    adminAuthRespond(404, ['error' => 'The requested sign-in action was not found.']);
} catch (Throwable $exception) {
    error_log('KomunidadKo admin authentication failed: ' . $exception->getMessage());
    adminAuthRespond(500, ['error' => 'Administrator sign-in is temporarily unavailable.']);
}
