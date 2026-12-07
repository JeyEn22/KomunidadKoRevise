<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

use KomunidadKo\Registration\OwnerRegistrationConflictException;
use KomunidadKo\Registration\OwnerRegistrationDeliveryException;
use KomunidadKo\Registration\OwnerRegistrationExpiredException;
use KomunidadKo\Registration\OwnerRegistrationRateLimitException;
use KomunidadKo\Registration\OwnerRegistrationService;
use KomunidadKo\Registration\RegistrationMailer;
use KomunidadKo\Security\OwnerRegistrationSession;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function ownerRegistrationRespond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function ownerRegistrationBody(): array
{
    $body = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($body)) {
        ownerRegistrationRespond(400, ['error' => 'The request body must be valid JSON.']);
    }

    return $body;
}

function ownerRegistrationPostLimitBytes(): int
{
    $limit = trim((string) ini_get('post_max_size'));
    if ($limit === '' || $limit === '0') {
        return 0;
    }

    $unit = strtolower(substr($limit, -1));
    $value = (float) $limit;
    $multiplier = match ($unit) {
        'g' => 1024 ** 3,
        'm' => 1024 ** 2,
        'k' => 1024,
        default => 1,
    };

    return (int) ($value * $multiplier);
}

try {
    $pdo = Database::connection();
    $session = new OwnerRegistrationSession();
    $session->start();
    $service = new OwnerRegistrationService($pdo, new RegistrationMailer());
    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET' && $action === 'csrf') {
        $completedReference = $session->completedReference();
        $registrationState = $completedReference === null
            ? null
            : $service->completedRegistration($completedReference);
        $pendingRequestId = $session->pendingRequestId();
        if ($registrationState === null && $pendingRequestId !== null) {
            $registrationState = $service->pendingRegistration($pendingRequestId);
            if ($registrationState === null) {
                $session->clearPendingRequestId();
            } elseif ($registrationState['status'] === 'expired') {
                $session->clearPendingRequestId();
            }
        }

        ownerRegistrationRespond(200, [
            'csrf_token' => $session->csrfToken(),
            'registration_state' => $registrationState,
        ]);
    }

    if ($method !== 'POST') {
        ownerRegistrationRespond(405, ['error' => 'This method is not supported.']);
    }

    $csrfToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? null;
    if ($action === 'submit') {
        $csrfToken = $_POST['csrf_token'] ?? $csrfToken;
    }
    if (!$session->verifyCsrfToken(is_string($csrfToken) ? $csrfToken : null)) {
        ownerRegistrationRespond(403, ['error' => 'Your secure registration session expired. Refresh the page and try again.']);
    }

    if ($action === 'submit') {
        $contentLength = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
        $postLimit = ownerRegistrationPostLimitBytes();
        if (
            $contentLength > 22 * 1024 * 1024
            || ($postLimit > 0 && $contentLength > $postLimit)
        ) {
            ownerRegistrationRespond(413, [
                'error' => 'The upload is too large. Keep each document under 5 MB and total documents under 20 MB.',
            ]);
        }

        $registrationJson = $_POST['registration'] ?? null;
        if (!is_string($registrationJson)) {
            ownerRegistrationRespond(400, ['error' => 'The registration details were not received. Please submit again.']);
        }
        $registration = json_decode($registrationJson, true);
        if (!is_array($registration)) {
            ownerRegistrationRespond(400, ['error' => 'The registration details must be valid JSON.']);
        }

        $actorIp = filter_var($_SERVER['REMOTE_ADDR'] ?? null, FILTER_VALIDATE_IP) !== false
            ? $_SERVER['REMOTE_ADDR']
            : null;
        $result = $service->submit(
            $registration,
            $_FILES,
            $session->sessionHash(),
            $actorIp,
            (string) ($_SERVER['HTTP_USER_AGENT'] ?? '')
        );
        $session->setPendingRequestId((int) $result['request_id']);
        unset($result['request_id']);
        ownerRegistrationRespond(200, $result);
    }

    if ($action === 'verify') {
        $body = ownerRegistrationBody();
        $code = is_string($body['code'] ?? null) ? trim($body['code']) : '';
        $requestId = $session->pendingRequestId();
        if ($requestId === null) {
            ownerRegistrationRespond(401, ['error' => 'Start your registration again to verify your email.']);
        }
        $verified = $service->verifyEmail($requestId, $session->sessionHash(), $code);
        $session->completeRegistration($verified['reference_code']);
        ownerRegistrationRespond(200, [
            'message' => 'Your email is verified. Your registration is now in the administrator review queue.',
            'registration' => ['reference_code' => $verified['reference_code']],
        ]);
    }

    if ($action === 'resend') {
        $requestId = $session->pendingRequestId();
        if ($requestId === null) {
            ownerRegistrationRespond(401, ['error' => 'Start your registration again to request a verification code.']);
        }
        ownerRegistrationRespond(
            200,
            $service->resendVerificationCode($requestId, $session->sessionHash())
        );
    }

    if ($action === 'new') {
        $session->clearCompletedRegistration();
        ownerRegistrationRespond(200, ['started' => true]);
    }

    ownerRegistrationRespond(404, ['error' => 'The requested registration action was not found.']);
} catch (OwnerRegistrationDeliveryException $exception) {
    $session->setPendingRequestId($exception->requestId);
    ownerRegistrationRespond(503, [
        'error' => $exception->getMessage(),
        'verification_pending' => true,
        'state_changed' => true,
        'email' => $exception->email,
        'registration' => ['reference_code' => $exception->referenceCode],
        'resend_wait_seconds' => 60,
    ]);
} catch (OwnerRegistrationExpiredException $exception) {
    $session->clearPendingRequestId();
    ownerRegistrationRespond(410, [
        'error' => $exception->getMessage(),
        'registration_expired' => true,
    ]);
} catch (OwnerRegistrationRateLimitException $exception) {
    ownerRegistrationRespond(429, [
        'error' => $exception->getMessage(),
        'resend_wait_seconds' => $exception->resendWaitSeconds,
    ]);
} catch (OwnerRegistrationConflictException $exception) {
    ownerRegistrationRespond(409, ['error' => $exception->getMessage()]);
} catch (InvalidArgumentException $exception) {
    ownerRegistrationRespond(422, ['error' => $exception->getMessage()]);
} catch (Throwable $exception) {
    error_log('KomunidadKo owner registration failed: ' . $exception->getMessage());
    ownerRegistrationRespond(500, ['error' => 'The registration request could not be completed.']);
}
