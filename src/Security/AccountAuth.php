<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

use InvalidArgumentException;
use PDO;

final class AccountAuth
{
    public function __construct(private PDO $pdo)
    {
    }

    public function authenticate(string $email, string $password): ?array
    {
        $statement = $this->pdo->prepare(
            "SELECT u.id, u.name, u.email, u.role, u.tenant_id, u.password,
                    u.status, u.email_verified_at
             FROM users u
             WHERE LOWER(u.email) = LOWER(:email)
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
               )
             LIMIT 1"
        );
        $statement->execute(['email' => trim($email)]);
        $user = $statement->fetch();
        if (!is_array($user) || !password_verify($password, $user['password'])) {
            return null;
        }

        if ($user['email_verified_at'] === null) {
            throw new InvalidArgumentException('Verify your email address before signing in.');
        }
        if ($user['status'] !== 'active') {
            throw new InvalidArgumentException('This account is not active. Contact your community administrator.');
        }

        return [
            'id' => (int) $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role'],
            'tenant_id' => $user['tenant_id'] === null ? null : (int) $user['tenant_id'],
        ];
    }
}
