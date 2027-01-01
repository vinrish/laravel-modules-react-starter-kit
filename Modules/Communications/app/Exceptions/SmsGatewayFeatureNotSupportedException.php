<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class SmsGatewayFeatureNotSupportedException extends RuntimeException
{
    public function __construct(string $provider)
    {
        parent::__construct("The {$provider} SMS gateway does not support scheduling or DLT template options.");
    }
}
