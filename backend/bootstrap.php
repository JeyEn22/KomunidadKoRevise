<?php

declare(strict_types=1);

require_once dirname(__DIR__) . DIRECTORY_SEPARATOR
    . 'database' . DIRECTORY_SEPARATOR
    . 'config' . DIRECTORY_SEPARATOR
    . 'Database.php';

spl_autoload_register(static function (string $class): void {
    $prefix = 'KomunidadKo\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }

    $relativeClass = substr($class, strlen($prefix));
    $path = __DIR__ . DIRECTORY_SEPARATOR . 'src' . DIRECTORY_SEPARATOR
        . str_replace('\\', DIRECTORY_SEPARATOR, $relativeClass) . '.php';

    if (is_file($path)) {
        require_once $path;
    }
});
