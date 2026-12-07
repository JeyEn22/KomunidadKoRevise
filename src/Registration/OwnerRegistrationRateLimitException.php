<?php

declare(strict_types=1);

namespace KomunidadKo\Registration;

use RuntimeException;

final class OwnerRegistrationRateLimitException extends RuntimeException
{
    public function __construct(
        public readonly int $resendWaitSeconds
    ) {
        parent::__construct(
            'Please wait ' . $resendWaitSeconds . ' seconds before requesting another code.'
        );
    }
}
