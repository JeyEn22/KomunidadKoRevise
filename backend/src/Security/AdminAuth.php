<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

use PDO;
use RuntimeException;

final class AdminAuth
{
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

    public function login(string $email, string $password): bool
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
            return false;
        }

        $this->establishSession((int) $user['id']);
        return true;
    }

    public function currentAdmin(): ?array
    {
        $userId = filter_var($_SESSION['admin_user_id'] ?? null, FILTER_VALIDATE_INT);
        if ($userId === false || $userId === null) {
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

    public function firstAdminSetupAvailable(): bool
    {
        if (!$this->isLocalRequest()) {
            return false;
        }

        return (int) $this->pdo->query(
            "SELECT COUNT(*) FROM users WHERE role = 'super_admin'"
        )->fetchColumn() === 0;
    }

    public function createFirstAdmin(string $name, string $email, string $password): int
    {
        if (!$this->isLocalRequest()) {
            throw new RuntimeException('Initial administrator setup is only available locally.');
        }

        $this->pdo->beginTransaction();
        try {
            $this->pdo->exec('LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE');
            $existingAdmins = (int) $this->pdo->query(
                "SELECT COUNT(*) FROM users WHERE role = 'super_admin'"
            )->fetchColumn();

            if ($existingAdmins !== 0) {
                throw new RuntimeException('An administrator account has already been created.');
            }

            $statement = $this->pdo->prepare(
                "INSERT INTO users (tenant_id, name, email, password, role, status, created_at, updated_at)
                 VALUES (NULL, :name, :email, :password, 'super_admin', 'active', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
                 RETURNING id"
            );
            $statement->execute([
                'name' => trim($name),
                'email' => strtolower(trim($email)),
                'password' => password_hash($password, PASSWORD_DEFAULT),
            ]);
            $userId = (int) $statement->fetchColumn();
            $this->pdo->commit();
        } catch (\Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $exception;
        }

        $this->establishSession($userId);
        return $userId;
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
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }

    private function isLocalRequest(): bool
    {
        return in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1', '::1'], true);
    }
}
