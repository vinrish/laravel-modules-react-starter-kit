<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class WhatsAppTemplateNotFoundException extends RuntimeException
{
    public function __construct(string $templateKey)
    {
        parent::__construct("The WhatsApp template [{$templateKey}] is not configured.");
    }
}
