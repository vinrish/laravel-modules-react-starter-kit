<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class SmsGatewayRejectedException extends RuntimeException
{
    public function __construct(string $gatewayName)
    {
        parent::__construct("The SMS gateway [{$gatewayName}] rejected the send request.");
    }
}
