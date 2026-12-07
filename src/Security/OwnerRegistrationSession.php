<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

final class OwnerRegistrationSession
{
    public function start(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        session_name('komunidadko_registration');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();

        if (!isset($_SESSION['owner_registration_session_initialized'])) {
            session_regenerate_id(true);
            $_SESSION['owner_registration_session_initialized'] = true;
        }
    }

    public function csrfToken(): string
    {
        if (!isset($_SESSION['owner_registration_csrf_token'])) {
            $_SESSION['owner_registration_csrf_token'] = bin2hex(random_bytes(32));
        }

        return $_SESSION['owner_registration_csrf_token'];
    }

    public function verifyCsrfToken(?string $token): bool
    {
        return is_string($token)
            && isset($_SESSION['owner_registration_csrf_token'])
            && hash_equals($_SESSION['owner_registration_csrf_token'], $token);
    }

    public function sessionHash(): string
    {
        return hash('sha256', session_id());
    }

    public function pendingRequestId(): ?int
    {
        $requestId = filter_var(
            $_SESSION['owner_registration_pending_request_id'] ?? null,
            FILTER_VALIDATE_INT
        );

        return $requestId === false || $requestId === null ? null : $requestId;
    }

    public function setPendingRequestId(int $requestId): void
    {
        $_SESSION['owner_registration_pending_request_id'] = $requestId;
        unset($_SESSION['owner_registration_complete_reference']);
    }

    public function clearPendingRequestId(): void
    {
        unset($_SESSION['owner_registration_pending_request_id']);
    }

    public function completeRegistration(string $referenceCode): void
    {
        unset($_SESSION['owner_registration_pending_request_id']);
        $_SESSION['owner_registration_complete_reference'] = $referenceCode;
    }

    public function completedReference(): ?string
    {
        $referenceCode = $_SESSION['owner_registration_complete_reference'] ?? null;

        return is_string($referenceCode) ? $referenceCode : null;
    }

    public function clearCompletedRegistration(): void
    {
        unset($_SESSION['owner_registration_complete_reference']);
    }
}
