<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use RuntimeException;

final class EmailTemplateVariablesMissingException extends RuntimeException
{
    /**
     * @param  non-empty-list<string>  $variables
     */
    public function __construct(string $templateKey, array $variables)
    {
        parent::__construct(sprintf(
            'The email template [%s] requires values for: %s.',
            $templateKey,
            implode(', ', $variables),
        ));
    }
}
