<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

use PDO;

final class AccountAuthSession
{
    public function start(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        session_name('komunidadko_account');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }

    public function csrfToken(): string
    {
        if (!isset($_SESSION['account_csrf_token'])) {
            $_SESSION['account_csrf_token'] = bin2hex(random_bytes(32));
        }

        return $_SESSION['account_csrf_token'];
    }

    public function verifyCsrfToken(?string $token): bool
    {
        return is_string($token)
            && isset($_SESSION['account_csrf_token'])
            && hash_equals($_SESSION['account_csrf_token'], $token);
    }

    public function pendingRegistrationRequestId(): ?int
    {
        $requestId = filter_var($_SESSION['pending_account_registration_id'] ?? null, FILTER_VALIDATE_INT);
        return $requestId === false || $requestId === null ? null : $requestId;
    }

    public function setPendingRegistrationRequestId(?int $requestId): void
    {
        if ($requestId === null) {
            unset($_SESSION['pending_account_registration_id']);
        } else {
            $_SESSION['pending_account_registration_id'] = $requestId;
        }
    }

    public function completeRegistrationChallenge(): void
    {
        unset($_SESSION['pending_account_registration_id']);
        session_regenerate_id(true);
        $_SESSION['account_csrf_token'] = bin2hex(random_bytes(32));
    }

    public function establishAccount(int $userId): void
    {
        session_regenerate_id(true);
        unset($_SESSION['pending_account_registration_id']);
        $_SESSION['account_user_id'] = $userId;
        $_SESSION['account_csrf_token'] = bin2hex(random_bytes(32));
    }

    public function currentAccount(PDO $pdo): ?array
    {
        $userId = filter_var($_SESSION['account_user_id'] ?? null, FILTER_VALIDATE_INT);
        if ($userId === false || $userId === null) {
            return null;
        }

        $statement = $pdo->prepare(
            "SELECT u.id, u.name, u.email, u.role, u.tenant_id
             FROM users u
             WHERE u.id = :id
               AND u.status = 'active'
               AND u.email_verified_at IS NOT NULL
               AND u.role <> 'super_admin'
               AND u.deleted_at IS NULL
               AND (
                    u.tenant_id IS NULL
                    OR EXISTS (
                        SELECT 1 FROM tenants t
                        WHERE t.id = u.tenant_id
                          AND t.status IN ('active', 'onboarding')
                          AND t.deleted_at IS NULL
                    )
               )"
        );
        $statement->execute(['id' => $userId]);
        $account = $statement->fetch();
        if (!is_array($account)) {
            unset($_SESSION['account_user_id']);
            return null;
        }

        return $account;
    }

    public function logout(): void
    {
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $parameters = session_get_cookie_params();
            setcookie(session_name(), '', [
                'expires' => time() - 42000,
                'path' => $parameters['path'],
                'domain' => $parameters['domain'],
                'secure' => $parameters['secure'],
                'httponly' => $parameters['httponly'],
                'samesite' => $parameters['samesite'] ?? 'Lax',
            ]);
        }
        session_destroy();
    }
}
