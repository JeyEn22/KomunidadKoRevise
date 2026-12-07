<?php

declare(strict_types=1);

namespace KomunidadKo\Registration;

use RuntimeException;
use Throwable;

final class OwnerRegistrationDeliveryException extends RuntimeException
{
    public function __construct(
        public readonly int $requestId,
        public readonly string $referenceCode,
        public readonly string $email,
        Throwable $previous
    ) {
        parent::__construct(
            'Your registration was saved, but we could not send the verification code. Use “Resend code” to try again.',
            0,
            $previous
        );
    }
}
