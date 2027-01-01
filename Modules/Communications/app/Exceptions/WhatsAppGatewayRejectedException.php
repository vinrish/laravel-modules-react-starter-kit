<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class WhatsAppGatewayRejectedException extends RuntimeException
{
    public function __construct(string $gatewayName)
    {
        parent::__construct("The WhatsApp gateway [{$gatewayName}] rejected the send request.");
    }
}
