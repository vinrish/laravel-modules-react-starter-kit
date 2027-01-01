<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class WhatsAppGatewayNotConfiguredException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('No enabled WhatsApp gateway is configured for this request.');
    }
}
