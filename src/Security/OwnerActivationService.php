<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

use InvalidArgumentException;
use PDO;
use RuntimeException;
use Throwable;

final class OwnerActivationService
{
    public function __construct(private PDO $pdo)
    {
    }

    public function inspect(string $token): ?array
    {
        $tokenHash = $this->tokenHash($token);
        $statement = $this->pdo->prepare(
            "SELECT u.name, u.email, t.expires_at
             FROM owner_account_activation_tokens t
             JOIN users u ON u.id = t.user_id
             WHERE t.token_hash = :token_hash
               AND t.expires_at > CURRENT_TIMESTAMP
               AND u.status = 'inactive'
               AND u.role = 'hoa_admin'
               AND u.deleted_at IS NULL"
        );
        $statement->execute(['token_hash' => $tokenHash]);
        $owner = $statement->fetch();

        return is_array($owner)
            ? ['name' => $owner['name'], 'email' => $owner['email']]
            : null;
    }

    public function activate(string $token, string $password): void
    {
        $tokenHash = $this->tokenHash($token);
        if (strlen($password) < 12 || strlen($password) > 72) {
            throw new InvalidArgumentException('Use a password between 12 and 72 characters.');
        }

        $this->pdo->beginTransaction();
        try {
            $statement = $this->pdo->prepare(
                "SELECT t.id AS token_id, u.id AS user_id
                 FROM owner_account_activation_tokens t
                 JOIN users u ON u.id = t.user_id
                 WHERE t.token_hash = :token_hash
                   AND t.expires_at > CURRENT_TIMESTAMP
                   AND u.status = 'inactive'
                   AND u.role = 'hoa_admin'
                   AND u.deleted_at IS NULL
                 FOR UPDATE OF t, u"
            );
            $statement->execute(['token_hash' => $tokenHash]);
            $activation = $statement->fetch();
            if (!is_array($activation)) {
                throw new InvalidArgumentException('This activation link is invalid or has expired.');
            }

            $activateAccount = $this->pdo->prepare(
                "UPDATE users
                 SET password = :password,
                     status = 'active',
                     email_verified_at = COALESCE(email_verified_at, CURRENT_TIMESTAMP),
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = :id AND status = 'inactive'"
            );
            $activateAccount->execute([
                'password' => password_hash($password, PASSWORD_DEFAULT),
                'id' => $activation['user_id'],
            ]);
            if ($activateAccount->rowCount() !== 1) {
                throw new RuntimeException('The owner account could not be activated.');
            }

            $removeToken = $this->pdo->prepare(
                'DELETE FROM owner_account_activation_tokens WHERE id = :id'
            );
            $removeToken->execute(['id' => $activation['token_id']]);

            $activateBatches = $this->pdo->prepare(
                "UPDATE owner_registration_batches
                 SET status = 'active', updated_at = CURRENT_TIMESTAMP
                 WHERE owner_user_id = :user_id AND status IN ('approved', 'invited')"
            );
            $activateBatches->execute(['user_id' => $activation['user_id']]);

            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $exception;
        }
    }

    private function tokenHash(string $token): string
    {
        if (preg_match('/\A[a-f0-9]{64}\z/', $token) !== 1) {
            throw new InvalidArgumentException('This activation link is invalid or has expired.');
        }

        return hash('sha256', $token);
    }
}
