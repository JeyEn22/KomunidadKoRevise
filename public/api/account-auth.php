<?php

declare(strict_types=1);

require_once dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'bootstrap.php';

use KomunidadKo\Security\AccountAuth;
use KomunidadKo\Security\AccountAuthSession;

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function accountAuthRespond(int $status, array $payload): never
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function accountAuthBody(): array
{
    $body = json_decode((string) file_get_contents('php://input'), true);
    if (!is_array($body)) {
        accountAuthRespond(400, ['error' => 'The request body must be valid JSON.']);
    }

    return $body;
}

try {
    $pdo = Database::connection();
    $session = new AccountAuthSession();
    $session->start();
    $action = $_GET['action'] ?? '';
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($method === 'GET' && in_array($action, ['csrf', 'status'], true)) {
        accountAuthRespond(200, [
            'csrf_token' => $session->csrfToken(),
            'account' => $session->currentAccount($pdo),
        ]);
    }
    if ($method !== 'POST') {
        accountAuthRespond(405, ['error' => 'This method is not supported.']);
    }

    $body = accountAuthBody();
    $csrfToken = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ($body['csrf_token'] ?? null);
    if (!$session->verifyCsrfToken(is_string($csrfToken) ? $csrfToken : null)) {
        accountAuthRespond(403, ['error' => 'Your secure session expired. Refresh the page and try again.']);
    }

    if ($action === 'login') {
        $email = is_string($body['email'] ?? null) ? trim($body['email']) : '';
        $password = is_string($body['password'] ?? null) ? $body['password'] : '';
        if (
            $email === ''
            || strlen($email) > 254
            || filter_var($email, FILTER_VALIDATE_EMAIL) === false
            || $password === ''
            || strlen($password) > 1024
        ) {
            accountAuthRespond(422, ['error' => 'Enter a valid email address and password.']);
        }

        $now = time();
        $loginWindow = $_SESSION['account_login_window'] ?? null;
        if (!is_array($loginWindow) || !isset($loginWindow['started_at'], $loginWindow['attempts'])) {
            $loginWindow = ['started_at' => $now, 'attempts' => 0];
        } elseif ($now - (int) $loginWindow['started_at'] >= 900) {
            $loginWindow = ['started_at' => $now, 'attempts' => 0];
        }
        if ((int) $loginWindow['attempts'] >= 10) {
            accountAuthRespond(429, ['error' => 'Too many sign-in attempts. Wait 15 minutes and try again.']);
        }

        try {
            $account = (new AccountAuth($pdo))->authenticate($email, $password);
        } catch (InvalidArgumentException $exception) {
            accountAuthRespond(403, ['error' => $exception->getMessage()]);
        }
        if ($account === null) {
            $loginWindow['attempts'] = (int) $loginWindow['attempts'] + 1;
            $_SESSION['account_login_window'] = $loginWindow;
            accountAuthRespond(401, ['error' => 'The email or password is incorrect.']);
        }

        unset($_SESSION['account_login_window']);
        $session->establishAccount($account['id']);
        accountAuthRespond(200, [
            'account' => $session->currentAccount($pdo),
            'csrf_token' => $session->csrfToken(),
        ]);
    }

    if ($action === 'logout') {
        $session->logout();
        accountAuthRespond(200, ['logged_out' => true]);
    }

    accountAuthRespond(404, ['error' => 'The requested account action was not found.']);
} catch (Throwable $exception) {
    error_log('KomunidadKo account authentication failed: ' . $exception->getMessage());
    accountAuthRespond(500, ['error' => 'Sign-in is temporarily unavailable.']);
}
