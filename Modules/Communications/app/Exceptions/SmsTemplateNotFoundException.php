<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class SmsTemplateNotFoundException extends RuntimeException
{
    public function __construct(string $templateKey)
    {
        parent::__construct("The SMS template [{$templateKey}] could not be found.");
    }
}
