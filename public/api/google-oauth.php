<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

use KomunidadKo\Registration\MailDeliveryException;
use KomunidadKo\Registration\RegistrationMailer;
use KomunidadKo\Security\AccountAuthSession;
use KomunidadKo\Security\AdminAuth;
use KomunidadKo\Security\AdminLoginOtpService;
use KomunidadKo\Security\GoogleOAuthService;

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function googleOAuthRespond(int $status, array $payload): never
{
    header('Content-Type: application/json; charset=utf-8');
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function googleOAuthStartSession(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }

    ini_set('session.use_strict_mode', '1');
    ini_set('session.use_only_cookies', '1');
    session_name('komunidadko_google_oauth');
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'secure' => isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

function googleOAuthRedirect(string $role, string $result): never
{
    $target = $role === 'admin' ? '../admin/' : '../account/';
    header('Location: ' . $target . '?google=' . rawurlencode($result), true, 303);
    exit;
}

try {
    $service = new GoogleOAuthService();
    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET' && $action === 'status') {
        $role = $_GET['role'] ?? '';
        if (!is_string($role) || !in_array($role, ['admin', 'owner'], true)) {
            googleOAuthRespond(422, ['error' => 'Choose a valid account type.']);
        }
        googleOAuthRespond(200, ['enabled' => $service->isConfigured()]);
    }

    if ($method === 'GET' && $action === 'start') {
        $role = $_GET['role'] ?? '';
        if (!is_string($role) || !in_array($role, ['admin', 'owner'], true)) {
            googleOAuthRespond(422, ['error' => 'Choose a valid account type.']);
        }
        if (!$service->isConfigured()) {
            googleOAuthRedirect($role, 'error');
        }

        googleOAuthStartSession();
        session_regenerate_id(true);
        $state = $role . '.' . bin2hex(random_bytes(32));
        $codeVerifier = rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
        $_SESSION['google_oauth_state'] = $state;
        $_SESSION['google_oauth_verifier'] = $codeVerifier;
        $_SESSION['google_oauth_role'] = $role;
        $_SESSION['google_oauth_started_at'] = time();
        session_write_close();

        header('Location: ' . $service->authorizationUrl($state, $codeVerifier), true, 302);
        exit;
    }

    if ($method !== 'GET' || ($action !== '' && $action !== 'callback')) {
        googleOAuthRespond(404, ['error' => 'The requested Google sign-in action was not found.']);
    }

    googleOAuthStartSession();
    $state = $_GET['state'] ?? '';
    $role = 'owner';
    if (
        is_string($state)
        && preg_match('/\A(admin|owner)\.([a-f0-9]{64})\z/', $state, $stateParts) === 1
    ) {
        $role = $stateParts[1];
    }
    $savedState = $_SESSION['google_oauth_state'] ?? null;
    $savedVerifier = $_SESSION['google_oauth_verifier'] ?? null;
    $savedRole = $_SESSION['google_oauth_role'] ?? null;
    $startedAt = $_SESSION['google_oauth_started_at'] ?? 0;
    unset(
        $_SESSION['google_oauth_state'],
        $_SESSION['google_oauth_verifier'],
        $_SESSION['google_oauth_role'],
        $_SESSION['google_oauth_started_at']
    );
    session_write_close();

    if (
        !is_string($state)
        || !is_string($savedState)
        || !hash_equals($savedState, $state)
        || !is_string($savedVerifier)
        || $savedRole !== $role
        || !is_int($startedAt)
        || $startedAt < time() - 600
    ) {
        googleOAuthRedirect($role, 'error');
    }
    $authorizationCode = $_GET['code'] ?? null;
    if (
        isset($_GET['error'])
        || !is_string($authorizationCode)
        || $authorizationCode === ''
        || strlen($authorizationCode) > 4096
        || preg_match('/[\x00-\x20\x7F]/', $authorizationCode) === 1
    ) {
        googleOAuthRedirect($role, 'error');
    }

    $identity = $service->verifiedIdentity($authorizationCode, $savedVerifier);
    $pdo = Database::connection();
    $userId = $service->resolveUserId($pdo, $role, $identity);

    if ($role === 'admin') {
        $auth = new AdminAuth($pdo);
        $auth->startSession();
        $auth->beginLoginChallenge($userId);
        $otpService = new AdminLoginOtpService($pdo, new RegistrationMailer());
        try {
            $otpService->issue($userId, $auth->loginChallengeSessionHash());
        } catch (MailDeliveryException $exception) {
            $auth->cancelLoginChallenge();
            error_log('KomunidadKo Google admin sign-in email failed: ' . $exception->getMessage());
            googleOAuthRedirect($role, 'error');
        } catch (InvalidArgumentException) {
            if ($auth->pendingLoginUserId() !== $userId) {
                $auth->cancelLoginChallenge();
                googleOAuthRedirect($role, 'error');
            }
        }
        googleOAuthRedirect($role, 'otp');
    }

    $session = new AccountAuthSession();
    $session->start();
    $session->establishAccount($userId);
    googleOAuthRedirect($role, 'success');
} catch (Throwable $exception) {
    error_log('KomunidadKo Google sign-in failed: ' . $exception->getMessage());
    if (session_status() === PHP_SESSION_ACTIVE) {
        session_write_close();
    }

    $state = $_GET['state'] ?? '';
    $role = is_string($state) && str_starts_with($state, 'admin.') ? 'admin' : 'owner';
    googleOAuthRedirect($role, 'error');
}
