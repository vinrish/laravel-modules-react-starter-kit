<?php

declare(strict_types=1);

namespace Modules\Communications\Exceptions;

use InvalidArgumentException;

final class WhatsAppTemplateVariablesMissingException extends InvalidArgumentException
{
    /**
     * @param  list<string>  $missingVariables
     */
    public function __construct(string $templateKey, array $missingVariables)
    {
        parent::__construct(sprintf(
            'The WhatsApp template [%s] is missing required values for: %s.',
            $templateKey,
            implode(', ', $missingVariables),
        ));
    }
}
