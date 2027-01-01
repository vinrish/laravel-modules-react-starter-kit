<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class EmailGatewayNotConfiguredException extends RuntimeException
{
    public function __construct()
    {
        parent::__construct('No enabled email gateway is configured for this request.');
    }
}
