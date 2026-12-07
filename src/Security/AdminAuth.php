<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

use PDO;
use RuntimeException;

final class AdminAuth
{
    private const MAX_LOGIN_ATTEMPTS = 10;

    public function __construct(private PDO $pdo)
    {
    }

    public function startSession(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }

        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        session_name('komunidadko_admin');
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
        if (!isset($_SESSION['csrf_token'])) {
            $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
        }

        return $_SESSION['csrf_token'];
    }

    public function verifyCsrfToken(?string $token): bool
    {
        return is_string($token)
            && isset($_SESSION['csrf_token'])
            && hash_equals($_SESSION['csrf_token'], $token);
    }

    public function authenticateCredentials(string $email, string $password): ?int
    {
        $statement = $this->pdo->prepare(
            "SELECT id, password FROM users
             WHERE LOWER(email) = LOWER(:email)
               AND role = 'super_admin'
               AND status = 'active'
               AND deleted_at IS NULL
             LIMIT 1"
        );
        $statement->execute(['email' => trim($email)]);
        $user = $statement->fetch();

        if (!is_array($user) || !password_verify($password, $user['password'])) {
            return null;
        }

        return (int) $user['id'];
    }

    public function isLoginRateLimited(string $email, string $ipAddress): bool
    {
        $this->pdo->exec(
            "DELETE FROM admin_login_rate_limits
             WHERE updated_at < CURRENT_TIMESTAMP - INTERVAL '24 hours'"
        );

        $statement = $this->pdo->prepare(
            "SELECT attempts
             FROM admin_login_rate_limits
             WHERE identifier_type = :identifier_type
               AND identifier_hash = :identifier_hash
               AND window_started_at > CURRENT_TIMESTAMP - INTERVAL '15 minutes'"
        );
        foreach ($this->loginRateLimitKeys($email, $ipAddress) as [$type, $hash]) {
            $statement->execute([
                'identifier_type' => $type,
                'identifier_hash' => $hash,
            ]);
            $attempts = $statement->fetchColumn();
            if ($attempts !== false && (int) $attempts >= self::MAX_LOGIN_ATTEMPTS) {
                return true;
            }
        }

        return false;
    }

    public function recordFailedLogin(string $email, string $ipAddress): void
    {
        $statement = $this->pdo->prepare(
            "INSERT INTO admin_login_rate_limits (
                identifier_type, identifier_hash, attempts, window_started_at, updated_at
             ) VALUES (
                :identifier_type, :identifier_hash, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
             )
             ON CONFLICT (identifier_type, identifier_hash)
             DO UPDATE SET
                attempts = CASE
                    WHEN admin_login_rate_limits.window_started_at
                         <= CURRENT_TIMESTAMP - INTERVAL '15 minutes'
                    THEN 1
                    ELSE admin_login_rate_limits.attempts + 1
                END,
                window_started_at = CASE
                    WHEN admin_login_rate_limits.window_started_at
                         <= CURRENT_TIMESTAMP - INTERVAL '15 minutes'
                    THEN CURRENT_TIMESTAMP
                    ELSE admin_login_rate_limits.window_started_at
                END,
                updated_at = CURRENT_TIMESTAMP"
        );
        foreach ($this->loginRateLimitKeys($email, $ipAddress) as [$type, $hash]) {
            $statement->execute([
                'identifier_type' => $type,
                'identifier_hash' => $hash,
            ]);
        }
    }

    public function beginLoginChallenge(int $userId): void
    {
        if ($this->pendingLoginUserId() !== $userId) {
            session_regenerate_id(true);
        }
        unset($_SESSION['admin_user_id'], $_SESSION['admin_login_otp_verified_at']);
        $_SESSION['pending_admin_user_id'] = $userId;
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    public function pendingLoginUserId(): ?int
    {
        $userId = filter_var($_SESSION['pending_admin_user_id'] ?? null, FILTER_VALIDATE_INT);
        return $userId === false || $userId === null ? null : $userId;
    }

    public function loginChallengeSessionHash(): string
    {
        return hash('sha256', session_id());
    }

    public function cancelLoginChallenge(): void
    {
        unset($_SESSION['pending_admin_user_id']);
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    public function completeLogin(int $userId): void
    {
        unset($_SESSION['pending_admin_user_id']);
        $this->establishSession($userId);
    }

    public function currentAdmin(): ?array
    {
        $userId = filter_var($_SESSION['admin_user_id'] ?? null, FILTER_VALIDATE_INT);
        if (
            $userId === false
            || $userId === null
            || !isset($_SESSION['admin_login_otp_verified_at'])
        ) {
            return null;
        }

        $statement = $this->pdo->prepare(
            "SELECT id, name, email FROM users
             WHERE id = :id
               AND role = 'super_admin'
               AND status = 'active'
               AND deleted_at IS NULL"
        );
        $statement->execute(['id' => $userId]);
        $admin = $statement->fetch();

        if (!is_array($admin)) {
            unset($_SESSION['admin_user_id']);
            return null;
        }

        return $admin;
    }

    private function loginRateLimitKeys(string $email, string $ipAddress): array
    {
        $configuredKey = \Database::env('APP_DOCUMENT_ENCRYPTION_KEY', '');
        $rootKey = is_string($configuredKey) ? base64_decode($configuredKey, true) : false;
        if (!is_string($rootKey) || strlen($rootKey) !== 32) {
            throw new RuntimeException('Administrator login protection is not configured.');
        }

        $rateLimitKey = hash_hkdf(
            'sha256',
            $rootKey,
            32,
            'KomunidadKo admin login rate limit v1'
        );
        $validIpAddress = filter_var($ipAddress, FILTER_VALIDATE_IP);
        $normalizedIpAddress = $validIpAddress === false ? 'unknown' : $ipAddress;

        return [
            ['ip', hash_hmac('sha256', $normalizedIpAddress, $rateLimitKey)],
            ['email', hash_hmac('sha256', strtolower(trim($email)), $rateLimitKey)],
        ];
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
                'samesite' => 'Lax',
            ]);
        }
        session_destroy();
    }

    private function establishSession(int $userId): void
    {
        session_regenerate_id(true);
        $_SESSION['admin_user_id'] = $userId;
        $_SESSION['admin_login_otp_verified_at'] = time();
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
}
