<?php

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

if (in_array('--help', $argv, true)) {
    fwrite(STDOUT, "Create the first KomunidadKo super-admin locally.\n");
    fwrite(STDOUT, "Run: C:\\xampp\\php\\php.exe database\\scripts\\create-super-admin.php\n");
    exit(0);
}

require_once dirname(__DIR__) . DIRECTORY_SEPARATOR
    . 'config' . DIRECTORY_SEPARATOR . 'Database.php';

function readBootstrapLine(string $prompt): string
{
    fwrite(STDOUT, $prompt);
    $value = fgets(STDIN);
    if ($value === false) {
        throw new RuntimeException('Could not read the administrator details from the terminal.');
    }

    return trim($value);
}

function readHiddenPassword(string $prompt): string
{
    if (PHP_OS_FAMILY !== 'Windows') {
        throw new RuntimeException('This bootstrap command requires the Windows PowerShell secure prompt.');
    }

    $script = '$secure = Read-Host -Prompt "' . $prompt . '" -AsSecureString; '
        . '$pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure); '
        . 'try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer) } '
        . 'finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer) }';
    $process = proc_open(
        ['powershell.exe', '-NoLogo', '-NoProfile', '-Command', $script],
        [
            0 => ['file', 'CONIN$', 'r'],
            1 => ['pipe', 'w'],
            2 => ['pipe', 'w'],
        ],
        $pipes,
        null,
        null,
        ['bypass_shell' => true]
    );
    if (!is_resource($process)) {
        throw new RuntimeException('Could not start the hidden PowerShell password prompt.');
    }

    $password = stream_get_contents($pipes[1]);
    $error = stream_get_contents($pipes[2]);
    fclose($pipes[1]);
    fclose($pipes[2]);
    $exitCode = proc_close($process);
    if ($exitCode !== 0 || !is_string($password) || $password === '') {
        throw new RuntimeException(
            trim((string) $error) !== ''
                ? 'PowerShell could not read the password securely.'
                : 'No password was entered.'
        );
    }

    return rtrim($password, "\r\n");
}

try {
    fwrite(STDOUT, "Initial KomunidadKo super-admin bootstrap\n");
    $email = strtolower(readBootstrapLine('Administrator email (login username): '));
    if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
        throw new InvalidArgumentException('Enter a valid email address.');
    }

    fwrite(STDOUT, "Enter the password in the hidden PowerShell prompt. Do not share it in chat.\n");
    $password = readHiddenPassword('New admin password (12-72 characters)');
    $confirmation = readHiddenPassword('Confirm admin password');
    if (strlen($password) < 12 || strlen($password) > 72) {
        throw new InvalidArgumentException('Use an administrator password between 12 and 72 characters.');
    }
    if (!hash_equals($password, $confirmation)) {
        throw new InvalidArgumentException('The passwords do not match.');
    }

    $pdo = Database::connection();
    $identity = $pdo->query(
        "SELECT current_database() AS database, host(inet_server_addr()) AS server"
    )->fetch();
    if (
        !is_array($identity)
        || $identity['database'] !== 'komunidadko'
        || !in_array($identity['server'], ['127.0.0.1', '::1'], true)
    ) {
        throw new RuntimeException('Refusing to create an administrator outside the local komunidadko database.');
    }

    $migration = $pdo->prepare(
        'SELECT 1 FROM schema_migrations WHERE version = :version'
    );
    $migration->execute(['version' => '003_account_email_auth']);
    if ($migration->fetchColumn() === false) {
        throw new RuntimeException('Apply the KomunidadKo database migrations before bootstrapping an administrator.');
    }

    $pdo->beginTransaction();
    try {
        $pdo->exec('LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE');
        $adminCount = (int) $pdo->query(
            "SELECT COUNT(*) FROM users WHERE role = 'super_admin'"
        )->fetchColumn();
        if ($adminCount !== 0) {
            throw new RuntimeException('A super-admin already exists; the bootstrap command can only run once.');
        }

        $existingEmail = $pdo->prepare(
            'SELECT 1 FROM users WHERE LOWER(email) = :email LIMIT 1'
        );
        $existingEmail->execute(['email' => $email]);
        if ($existingEmail->fetchColumn() !== false) {
            throw new InvalidArgumentException('That email is already assigned to an account. Use a unique admin email.');
        }

        $createAdmin = $pdo->prepare(
            "INSERT INTO users (
                tenant_id, name, email, password, role, status, created_at, updated_at
             ) VALUES (
                NULL, :name, :email, :password, 'super_admin', 'active',
                CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
             )"
        );
        $createAdmin->execute([
            'name' => 'Administrator',
            'email' => $email,
            'password' => password_hash($password, PASSWORD_DEFAULT),
        ]);
        $pdo->commit();
    } catch (Throwable $exception) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $exception;
    }

    fwrite(STDOUT, "Initial super-admin created. The password was stored as a hash.\n");
    fwrite(STDOUT, "Sign in at http://localhost/KomunidadKo/admin/; email-code sign-in requires a working mail sender.\n");
} catch (Throwable $exception) {
    fwrite(STDERR, 'Super-admin bootstrap failed: ' . $exception->getMessage() . PHP_EOL);
    exit(1);
}
