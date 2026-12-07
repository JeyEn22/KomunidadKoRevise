<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

use DateTimeImmutable;
use InvalidArgumentException;
use PDO;
use RuntimeException;
use Throwable;
use KomunidadKo\Registration\RegistrationMailer;

final class AdminLoginOtpService
{
    private const RESEND_DELAY_SECONDS = 60;
    private const MAX_ATTEMPTS = 5;

    public function __construct(
        private PDO $pdo,
        private RegistrationMailer $mailer
    ) {
    }

    public function issue(int $userId, string $sessionHash): string
    {
        $this->validateSessionHash($sessionHash);
        $this->pdo->beginTransaction();
        try {
            $userStatement = $this->pdo->prepare(
                "SELECT email FROM users
                 WHERE id = :id
                   AND role = 'super_admin'
                   AND status = 'active'
                   AND deleted_at IS NULL
                 FOR UPDATE"
            );
            $userStatement->execute(['id' => $userId]);
            $email = $userStatement->fetchColumn();
            if (!is_string($email)) {
                throw new RuntimeException('Administrator sign-in is unavailable.');
            }

            $existingStatement = $this->pdo->prepare(
                "SELECT id, created_at FROM auth_email_otps
                 WHERE purpose = 'admin_login' AND user_id = :user_id
                 FOR UPDATE"
            );
            $existingStatement->execute(['user_id' => $userId]);
            $existing = $existingStatement->fetch();
            if (is_array($existing)) {
                $sentAt = new DateTimeImmutable($existing['created_at']);
                $secondsSinceSent = time() - $sentAt->getTimestamp();
                if ($secondsSinceSent < self::RESEND_DELAY_SECONDS) {
                    $remaining = self::RESEND_DELAY_SECONDS - max(0, $secondsSinceSent);
                    throw new InvalidArgumentException(
                        'Please wait ' . $remaining . ' seconds before requesting another code.'
                    );
                }
            }

            $code = (string) random_int(100000, 999999);
            if (is_array($existing)) {
                $saveOtp = $this->pdo->prepare(
                    "UPDATE auth_email_otps
                     SET email = :email,
                         otp_code_hash = :otp_code_hash,
                         session_hash = :session_hash,
                         expires_at = CURRENT_TIMESTAMP + INTERVAL '5 minutes',
                         attempts = 0,
                         created_at = CURRENT_TIMESTAMP,
                         updated_at = CURRENT_TIMESTAMP
                     WHERE id = :id"
                );
                $saveOtp->execute([
                    'email' => $email,
                    'otp_code_hash' => password_hash($code, PASSWORD_DEFAULT),
                    'session_hash' => $sessionHash,
                    'id' => $existing['id'],
                ]);
            } else {
                $saveOtp = $this->pdo->prepare(
                    "INSERT INTO auth_email_otps (
                        purpose, email, user_id, otp_code_hash, session_hash,
                        expires_at, attempts, created_at, updated_at
                     ) VALUES (
                        'admin_login', :email, :user_id, :otp_code_hash, :session_hash,
                        CURRENT_TIMESTAMP + INTERVAL '5 minutes', 0,
                        CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
                     )"
                );
                $saveOtp->execute([
                    'email' => $email,
                    'user_id' => $userId,
                    'otp_code_hash' => password_hash($code, PASSWORD_DEFAULT),
                    'session_hash' => $sessionHash,
                ]);
            }

            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $exception;
        }

        try {
            $this->mailer->sendAdminLoginCode($email, $code);
        } catch (Throwable $exception) {
            $removeOtp = $this->pdo->prepare(
                "DELETE FROM auth_email_otps
                 WHERE purpose = 'admin_login' AND user_id = :user_id AND session_hash = :session_hash"
            );
            $removeOtp->execute([
                'user_id' => $userId,
                'session_hash' => $sessionHash,
            ]);
            throw $exception;
        }

        return $email;
    }

    public function resendWaitSeconds(int $userId): int
    {
        $statement = $this->pdo->prepare(
            "SELECT created_at FROM auth_email_otps
             WHERE purpose = 'admin_login' AND user_id = :user_id"
        );
        $statement->execute(['user_id' => $userId]);
        $createdAt = $statement->fetchColumn();
        if (!is_string($createdAt)) {
            return 0;
        }

        $elapsed = time() - (new DateTimeImmutable($createdAt))->getTimestamp();
        return max(0, self::RESEND_DELAY_SECONDS - $elapsed);
    }

    public function verify(int $userId, string $sessionHash, string $code): void
    {
        $this->validateSessionHash($sessionHash);
        if (preg_match('/\A\d{6}\z/', $code) !== 1) {
            throw new InvalidArgumentException('Enter the six-digit sign-in code.');
        }

        $this->pdo->beginTransaction();
        try {
            $statement = $this->pdo->prepare(
                "SELECT id, otp_code_hash, expires_at, attempts
                 FROM auth_email_otps
                 WHERE purpose = 'admin_login'
                   AND user_id = :user_id
                   AND session_hash = :session_hash
                 FOR UPDATE"
            );
            $statement->execute([
                'user_id' => $userId,
                'session_hash' => $sessionHash,
            ]);
            $otp = $statement->fetch();
            if (
                !is_array($otp)
                || (int) $otp['attempts'] >= self::MAX_ATTEMPTS
                || new DateTimeImmutable($otp['expires_at']) <= new DateTimeImmutable()
            ) {
                throw new InvalidArgumentException('The sign-in code is invalid or has expired.');
            }

            if (!password_verify($code, $otp['otp_code_hash'])) {
                $incrementAttempts = $this->pdo->prepare(
                    'UPDATE auth_email_otps
                     SET attempts = attempts + 1, updated_at = CURRENT_TIMESTAMP
                     WHERE id = :id'
                );
                $incrementAttempts->execute(['id' => $otp['id']]);
                $this->pdo->commit();
                throw new InvalidArgumentException('The sign-in code is invalid or has expired.');
            }

            $verifyEmail = $this->pdo->prepare(
                "UPDATE users
                 SET email_verified_at = COALESCE(email_verified_at, CURRENT_TIMESTAMP),
                     updated_at = CURRENT_TIMESTAMP
                 WHERE id = :id AND role = 'super_admin' AND status = 'active'"
            );
            $verifyEmail->execute(['id' => $userId]);
            if ($verifyEmail->rowCount() !== 1) {
                throw new InvalidArgumentException('The sign-in code is invalid or has expired.');
            }

            $removeOtp = $this->pdo->prepare('DELETE FROM auth_email_otps WHERE id = :id');
            $removeOtp->execute(['id' => $otp['id']]);
            $this->pdo->commit();
        } catch (Throwable $exception) {
            if ($this->pdo->inTransaction()) {
                $this->pdo->rollBack();
            }
            throw $exception;
        }
    }

    private function validateSessionHash(string $sessionHash): void
    {
        if (preg_match('/\A[a-f0-9]{64}\z/', $sessionHash) !== 1) {
            throw new InvalidArgumentException('The administrator verification session is invalid.');
        }
    }
}
