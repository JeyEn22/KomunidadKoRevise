<?php

declare(strict_types=1);

namespace KomunidadKo\Security;

use RuntimeException;
use Throwable;

final class PrivateDocumentStorage
{
    private const FILE_MAGIC = "KKDOC1\0";
    private const CIPHER = 'aes-256-gcm';
    private const IV_BYTES = 12;
    private const TAG_BYTES = 16;
    private const MAX_PLAINTEXT_BYTES = 5 * 1024 * 1024;

    private function __construct(private string $key)
    {
    }

    public static function fromEnvironment(): self
    {
        $configuredKey = \Database::env('APP_DOCUMENT_ENCRYPTION_KEY', '');
        $key = is_string($configuredKey) ? base64_decode($configuredKey, true) : false;
        if (!is_string($key) || strlen($key) !== 32) {
            throw new RuntimeException('Private document encryption is not configured.');
        }
        if (
            !function_exists('openssl_encrypt')
            || !function_exists('openssl_decrypt')
            || !in_array(self::CIPHER, openssl_get_cipher_methods(), true)
        ) {
            throw new RuntimeException('Private document encryption is unavailable on this server.');
        }

        return new self($key);
    }

    public static function rootPath(string $projectRoot, bool $create = false): string
    {
        $storagePath = \Database::env(
            'KK_PRIVATE_STORAGE_PATH',
            $projectRoot . DIRECTORY_SEPARATOR . 'storage' . DIRECTORY_SEPARATOR . 'private'
        );
        if (!is_string($storagePath) || trim($storagePath) === '') {
            throw new RuntimeException('Private document storage is not configured.');
        }
        if (!preg_match('/^(?:[A-Za-z]:[\\\\\/]|[\\\\\/])/', $storagePath)) {
            $storagePath = $projectRoot . DIRECTORY_SEPARATOR . $storagePath;
        }
        if (
            $create
            && !is_dir($storagePath)
            && !mkdir($storagePath, 0700, true)
            && !is_dir($storagePath)
        ) {
            throw new RuntimeException('Private document storage could not be created.');
        }

        $root = realpath($storagePath);
        $publicRoot = realpath($projectRoot . DIRECTORY_SEPARATOR . 'public');
        if ($root === false || $publicRoot === false) {
            throw new RuntimeException('Private document storage could not be resolved.');
        }

        $normalizedRoot = strtolower(rtrim(str_replace('\\', '/', $root), '/'));
        $normalizedPublic = strtolower(rtrim(str_replace('\\', '/', $publicRoot), '/'));
        if (
            $normalizedRoot === $normalizedPublic
            || str_starts_with($normalizedRoot, $normalizedPublic . '/')
        ) {
            throw new RuntimeException('Private document storage must be outside the public directory.');
        }

        return $root;
    }

    public static function resolvePath(string $root, string $storageKey): string
    {
        if (
            $storageKey === ''
            || preg_match('/\A(?:[A-Za-z]:|[\\\\\/])/', $storageKey) === 1
            || preg_match('~(?:^|[\\\\/])\.{1,2}(?:[\\\\/]|$)~', $storageKey) === 1
            || preg_match('/[\x00-\x1F\x7F]/', $storageKey) === 1
        ) {
            throw new RuntimeException('Private document path is invalid.');
        }

        $candidate = realpath($root . DIRECTORY_SEPARATOR . str_replace(
            ['/', '\\'],
            DIRECTORY_SEPARATOR,
            $storageKey
        ));
        $rootPrefix = rtrim($root, DIRECTORY_SEPARATOR) . DIRECTORY_SEPARATOR;
        if (
            $candidate === false
            || !is_file($candidate)
            || !str_starts_with(strtolower($candidate), strtolower($rootPrefix))
        ) {
            throw new RuntimeException('Private document is unavailable.');
        }

        return $candidate;
    }

    public function encryptFileToPath(string $source, string $target): void
    {
        $this->writeNewFile($target, $this->encrypt(
            $this->readFile($source, self::MAX_PLAINTEXT_BYTES)
        ));
    }

    public function decryptFile(string $path): string
    {
        return $this->decrypt($this->readFile(
            $path,
            self::MAX_PLAINTEXT_BYTES + strlen(self::FILE_MAGIC) + self::IV_BYTES + self::TAG_BYTES
        ));
    }

    public function encryptExistingFileInPlace(string $path): bool
    {
        $plaintext = $this->readFile(
            $path,
            self::MAX_PLAINTEXT_BYTES + strlen(self::FILE_MAGIC) + self::IV_BYTES + self::TAG_BYTES
        );
        if (str_starts_with($plaintext, self::FILE_MAGIC)) {
            $this->decrypt($plaintext);
            return false;
        }

        $temporaryPath = $path . '.tmp-' . bin2hex(random_bytes(8));
        $backupPath = $path . '.plain-' . bin2hex(random_bytes(8));
        $this->writeNewFile($temporaryPath, $this->encrypt($plaintext));

        try {
            $temporaryContents = $this->readFile(
                $temporaryPath,
                self::MAX_PLAINTEXT_BYTES + strlen(self::FILE_MAGIC) + self::IV_BYTES + self::TAG_BYTES
            );
            if (!hash_equals(
                    hash('sha256', $plaintext),
                    hash('sha256', $this->decrypt($temporaryContents))
                )) {
                throw new RuntimeException('Private document encryption verification failed.');
            }
            if (!rename($path, $backupPath)) {
                throw new RuntimeException('Private document could not be replaced safely.');
            }
            if (!rename($temporaryPath, $path)) {
                if (!rename($backupPath, $path)) {
                    throw new RuntimeException('Private document recovery failed; preserve the backup file.');
                }
                throw new RuntimeException('Private document could not be replaced safely.');
            }

            $encryptedContents = $this->readFile(
                $path,
                self::MAX_PLAINTEXT_BYTES + strlen(self::FILE_MAGIC) + self::IV_BYTES + self::TAG_BYTES
            );
            if (!hash_equals(
                    hash('sha256', $plaintext),
                    hash('sha256', $this->decrypt($encryptedContents))
                )) {
                throw new RuntimeException('Private document encryption verification failed.');
            }
            if (!unlink($backupPath)) {
                throw new RuntimeException('A plaintext backup could not be removed safely.');
            }
        } catch (Throwable $exception) {
            if (is_file($backupPath)) {
                if (is_file($path) && !unlink($path)) {
                    throw new RuntimeException(
                        'Private document recovery failed; preserve the plaintext backup file.',
                        0,
                        $exception
                    );
                }
                if (!is_file($path) && !rename($backupPath, $path)) {
                    throw new RuntimeException(
                        'Private document recovery failed; preserve the plaintext backup file.',
                        0,
                        $exception
                    );
                }
            }
            if (is_file($temporaryPath) && !unlink($temporaryPath)) {
                error_log('KomunidadKo could not remove a temporary private-document file.');
            }
            throw $exception;
        }

        return true;
    }

    private function encrypt(string $plaintext): string
    {
        if (strlen($plaintext) > self::MAX_PLAINTEXT_BYTES) {
            throw new RuntimeException('Private supporting documents may not exceed 5 MB.');
        }

        $iv = random_bytes(self::IV_BYTES);
        $tag = '';
        $ciphertext = openssl_encrypt(
            $plaintext,
            self::CIPHER,
            $this->key,
            OPENSSL_RAW_DATA,
            $iv,
            $tag,
            self::FILE_MAGIC,
            self::TAG_BYTES
        );
        if (!is_string($ciphertext) || strlen($tag) !== self::TAG_BYTES) {
            throw new RuntimeException('Private document encryption failed.');
        }

        return self::FILE_MAGIC . $iv . $tag . $ciphertext;
    }

    private function decrypt(string $contents): string
    {
        $headerBytes = strlen(self::FILE_MAGIC);
        if (
            !str_starts_with($contents, self::FILE_MAGIC)
            || strlen($contents) < $headerBytes + self::IV_BYTES + self::TAG_BYTES
            || strlen($contents) > self::MAX_PLAINTEXT_BYTES + $headerBytes + self::IV_BYTES + self::TAG_BYTES
        ) {
            throw new RuntimeException('Private document is not encrypted or is incomplete.');
        }

        $ivOffset = $headerBytes;
        $tagOffset = $ivOffset + self::IV_BYTES;
        $ciphertextOffset = $tagOffset + self::TAG_BYTES;
        $plaintext = openssl_decrypt(
            substr($contents, $ciphertextOffset),
            self::CIPHER,
            $this->key,
            OPENSSL_RAW_DATA,
            substr($contents, $ivOffset, self::IV_BYTES),
            substr($contents, $tagOffset, self::TAG_BYTES),
            self::FILE_MAGIC
        );
        if (!is_string($plaintext)) {
            throw new RuntimeException('Private document integrity verification failed.');
        }

        return $plaintext;
    }

    private function readFile(string $path, int $maxBytes): string
    {
        $size = filesize($path);
        if (!is_int($size) || $size < 0 || $size > $maxBytes) {
            throw new RuntimeException('Private document is unavailable or exceeds its size limit.');
        }

        $contents = file_get_contents($path);
        if (!is_string($contents) || strlen($contents) !== $size) {
            throw new RuntimeException('Private document could not be read completely.');
        }

        return $contents;
    }

    private function writeNewFile(string $path, string $contents): void
    {
        $stream = fopen($path, 'xb');
        if (!is_resource($stream)) {
            throw new RuntimeException('A private supporting document could not be written.');
        }

        try {
            $offset = 0;
            $length = strlen($contents);
            while ($offset < $length) {
                $written = fwrite($stream, substr($contents, $offset));
                if (!is_int($written) || $written < 1) {
                    throw new RuntimeException('A private supporting document could not be written.');
                }
                $offset += $written;
            }
            if (!fflush($stream)) {
                throw new RuntimeException('A private supporting document could not be flushed.');
            }
        } catch (Throwable $exception) {
            fclose($stream);
            if (is_file($path) && !unlink($path)) {
                error_log('KomunidadKo could not remove an incomplete private-document file.');
            }
            throw $exception;
        }

        if (!fclose($stream)) {
            if (is_file($path) && !unlink($path)) {
                error_log('KomunidadKo could not remove an incomplete private-document file.');
            }
            throw new RuntimeException('A private supporting document could not be closed.');
        }
    }
}
