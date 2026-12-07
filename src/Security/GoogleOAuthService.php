<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

use InvalidArgumentException;
use PDO;
use RuntimeException;

final class GoogleOAuthService
{
    private const AUTHORIZATION_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
    private const TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
    private const USERINFO_ENDPOINT = 'https://openidconnect.googleapis.com/v1/userinfo';

    public function isConfigured(): bool
    {
        try {
            $this->configuration();
            return true;
        } catch (InvalidArgumentException) {
            return false;
        }
    }

    public function authorizationUrl(string $state, string $codeVerifier): string
    {
        $configuration = $this->configuration();
        $parameters = [
            'client_id' => $configuration['client_id'],
            'redirect_uri' => $configuration['redirect_uri'],
            'response_type' => 'code',
            'scope' => 'openid email profile',
            'state' => $state,
            'code_challenge' => $this->base64UrlEncode(hash('sha256', $codeVerifier, true)),
            'code_challenge_method' => 'S256',
        ];

        return self::AUTHORIZATION_ENDPOINT . '?' . http_build_query(
            $parameters,
            '',
            '&',
            PHP_QUERY_RFC3986
        );
    }

    public function verifiedIdentity(string $code, string $codeVerifier): array
    {
        $configuration = $this->configuration();
        $token = $this->requestJson(self::TOKEN_ENDPOINT, [
            'method' => 'POST',
            'header' => "Accept: application/json\r\n"
                . "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => http_build_query([
                'code' => $code,
                'client_id' => $configuration['client_id'],
                'client_secret' => $configuration['client_secret'],
                'redirect_uri' => $configuration['redirect_uri'],
                'grant_type' => 'authorization_code',
                'code_verifier' => $codeVerifier,
            ], '', '&', PHP_QUERY_RFC3986),
        ]);
        $accessToken = $token['access_token'] ?? null;
        if (!is_string($accessToken) || $accessToken === '') {
            throw new RuntimeException('Google did not return an access token.');
        }

        $profile = $this->requestJson(self::USERINFO_ENDPOINT, [
            'method' => 'GET',
            'header' => "Accept: application/json\r\n"
                . 'Authorization: Bearer ' . $accessToken . "\r\n",
        ]);
        $subject = $profile['sub'] ?? null;
        $email = $profile['email'] ?? null;
        if (
            !is_string($subject)
            || $subject === ''
            || strlen($subject) > 255
            || preg_match('/[\x00-\x20\x7F]/', $subject) === 1
            || !is_string($email)
            || filter_var($email, FILTER_VALIDATE_EMAIL) === false
            || ($profile['email_verified'] ?? false) !== true
        ) {
            throw new RuntimeException('Google did not return a verified account identity.');
        }

        return [
            'subject' => $subject,
            'email' => strtolower($email),
        ];
    }

    public function resolveUserId(PDO $pdo, string $role, array $identity): int
    {
        if (!in_array($role, ['admin', 'owner'], true)) {
            throw new InvalidArgumentException('Choose a valid KomunidadKo account type.');
        }
        if (
            !is_string($identity['subject'] ?? null)
            || $identity['subject'] === ''
            || !is_string($identity['email'] ?? null)
            || filter_var($identity['email'], FILTER_VALIDATE_EMAIL) === false
        ) {
            throw new InvalidArgumentException('Google did not return a valid account identity.');
        }

        $pdo->beginTransaction();
        try {
            $userId = $this->findEligibleUserByGoogleSubject(
                $pdo,
                $role,
                $identity['subject']
            );
            if ($userId !== null) {
                $pdo->commit();
                return $userId;
            }

            $userId = $this->findEligibleUserByEmail($pdo, $role, $identity['email']);
            if ($userId === null) {
                throw new InvalidArgumentException(
                    'No eligible KomunidadKo account matches this verified Google email.'
                );
            }

            $link = $pdo->prepare(
                'INSERT INTO user_google_identities (user_id, google_subject)
                 VALUES (:user_id, :google_subject)
                 ON CONFLICT DO NOTHING'
            );
            $link->execute([
                'user_id' => $userId,
                'google_subject' => $identity['subject'],
            ]);

            $linkedIdentities = $pdo->prepare(
                'SELECT user_id, google_subject
                 FROM user_google_identities
                 WHERE google_subject = :google_subject OR user_id = :user_id
                 FOR UPDATE'
            );
            $linkedIdentities->execute([
                'google_subject' => $identity['subject'],
                'user_id' => $userId,
            ]);
            $links = $linkedIdentities->fetchAll();
            if (
                count($links) !== 1
                || (int) $links[0]['user_id'] !== $userId
                || $links[0]['google_subject'] !== $identity['subject']
            ) {
                throw new InvalidArgumentException(
                    'This Google account is already linked to another KomunidadKo account.'
                );
            }

            $pdo->commit();
            return $userId;
        } catch (\Throwable $exception) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            throw $exception;
        }
    }

    private function findEligibleUserByGoogleSubject(
        PDO $pdo,
        string $role,
        string $subject
    ): ?int {
        $eligibility = $this->eligibilitySql($role);
        $statement = $pdo->prepare(
            "SELECT u.id
             FROM user_google_identities i
             JOIN users u ON u.id = i.user_id
             WHERE i.google_subject = :google_subject
               AND u.status = 'active'
               AND u.deleted_at IS NULL
               AND {$eligibility}
             FOR UPDATE OF i, u"
        );
        $statement->execute(['google_subject' => $subject]);
        $userId = $statement->fetchColumn();

        return $userId === false ? null : (int) $userId;
    }

    private function findEligibleUserByEmail(PDO $pdo, string $role, string $email): ?int
    {
        $eligibility = $this->eligibilitySql($role);
        $statement = $pdo->prepare(
            "SELECT u.id
             FROM users u
             WHERE LOWER(u.email) = LOWER(:email)
               AND u.status = 'active'
               AND u.deleted_at IS NULL
               AND {$eligibility}
             FOR UPDATE OF u"
        );
        $statement->execute(['email' => $email]);
        $userId = $statement->fetchColumn();

        return $userId === false ? null : (int) $userId;
    }

    private function eligibilitySql(string $role): string
    {
        if ($role === 'admin') {
            return "u.role = 'super_admin'";
        }

        return "u.role <> 'super_admin'
            AND u.email_verified_at IS NOT NULL
            AND (
                u.tenant_id IS NULL
                OR EXISTS (
                    SELECT 1 FROM tenants t
                    WHERE t.id = u.tenant_id
                      AND t.status IN ('active', 'onboarding')
                      AND t.deleted_at IS NULL
                )
            )";
    }

    private function configuration(): array
    {
        $clientId = trim((string) \Database::env('GOOGLE_OAUTH_CLIENT_ID', ''));
        $clientSecret = trim((string) \Database::env('GOOGLE_OAUTH_CLIENT_SECRET', ''));
        $redirectUri = trim((string) \Database::env('GOOGLE_OAUTH_REDIRECT_URI', ''));
        $parts = $redirectUri === '' ? false : parse_url($redirectUri);
        $scheme = is_array($parts) ? strtolower((string) ($parts['scheme'] ?? '')) : '';
        $host = is_array($parts) ? strtolower((string) ($parts['host'] ?? '')) : '';
        $localHost = in_array($host, ['localhost', '127.0.0.1', '::1'], true);

        if (
            $clientId === ''
            || $clientSecret === ''
            || $parts === false
            || $host === ''
            || !in_array($scheme, ['https', 'http'], true)
            || ($scheme !== 'https' && !($scheme === 'http' && $localHost))
            || isset($parts['user'])
            || isset($parts['pass'])
            || isset($parts['fragment'])
        ) {
            throw new InvalidArgumentException('Google sign-in is not configured.');
        }

        return [
            'client_id' => $clientId,
            'client_secret' => $clientSecret,
            'redirect_uri' => $redirectUri,
        ];
    }

    private function requestJson(string $url, array $options): array
    {
        if (
            filter_var(ini_get('allow_url_fopen'), FILTER_VALIDATE_BOOLEAN) !== true
            || !extension_loaded('openssl')
        ) {
            throw new RuntimeException('Secure Google sign-in requests are unavailable on this server.');
        }

        $context = stream_context_create([
            'http' => $options + [
                'timeout' => 10,
                'ignore_errors' => true,
                'protocol_version' => 1.1,
            ],
            'ssl' => [
                'verify_peer' => true,
                'verify_peer_name' => true,
            ],
        ]);
        set_error_handler(static function (): never {
            throw new RuntimeException('Google sign-in could not reach the identity service.');
        }, E_WARNING);
        try {
            $responseBody = file_get_contents($url, false, $context);
            $responseHeaders = $http_response_header ?? [];
        } finally {
            restore_error_handler();
        }
        if (!is_string($responseBody)) {
            throw new RuntimeException('Google sign-in returned an invalid response.');
        }

        $statusCode = 0;
        foreach ($responseHeaders as $header) {
            if (preg_match('/^HTTP\/\S+\s+(\d{3})\b/', $header, $matches) === 1) {
                $statusCode = (int) $matches[1];
            }
        }
        try {
            $payload = json_decode($responseBody, true, 512, JSON_THROW_ON_ERROR);
        } catch (\JsonException $exception) {
            throw new RuntimeException('Google sign-in returned an invalid response.', 0, $exception);
        }
        if ($statusCode < 200 || $statusCode >= 300 || !is_array($payload)) {
            throw new RuntimeException('Google sign-in could not be completed.');
        }

        return $payload;
    }

    private function base64UrlEncode(string $value): string
    {
        return rtrim(strtr(base64_encode($value), '+/', '-_'), '=');
    }
}
