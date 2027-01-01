<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class SmsTemplateVariablesMissingException extends RuntimeException
{
    /**
     * @param  non-empty-list<string>  $variables
     */
    public function __construct(string $templateKey, array $variables)
    {
        parent::__construct(sprintf(
            'The SMS template [%s] requires values for: %s.',
            $templateKey,
            implode(', ', $variables),
        ));
    }
}
