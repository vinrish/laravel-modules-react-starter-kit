<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class EmailTemplateNotFoundException extends RuntimeException
{
    public function __construct(string $templateKey)
    {
        parent::__construct("The email template [{$templateKey}] could not be found.");
    }
}
