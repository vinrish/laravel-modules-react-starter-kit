<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Sms;

use InvalidArgumentException;
use Modules\Communications\Exceptions\SmsTemplateNotFoundException;
use Modules\Communications\Exceptions\SmsTemplateVariablesMissingException;
use Modules\Communications\Models\SmsTemplate;
use RuntimeException;

final class SmsTemplateService
{
    /**
     * @param  array<string, string|int|float|bool>  $variables
     */
    public function render(string $templateKey, array $variables): string
    {
        $template = SmsTemplate::query()->where('key', $templateKey)->first();

        throw_if($template === null, SmsTemplateNotFoundException::class, $templateKey);

        $missingVariables = array_values(array_diff($template->variables(), array_keys($variables)));

        throw_if($missingVariables !== [], SmsTemplateVariablesMissingException::class, $templateKey, $missingVariables);

        $body = preg_replace_callback(
            '/\{\{\s*([A-Za-z][A-Za-z0-9_]*)\s*\}\}/',
            static function (array $matches) use ($variables): string {
                $value = $variables[$matches[1]];

                return match (true) {
                    is_string($value), is_int($value), is_float($value) => (string) $value,
                    is_bool($value) => $value ? 'true' : 'false',
                    default => throw new InvalidArgumentException('SMS template variables must be scalar values.'),
                };
            },
            $template->body,
        );

        throw_unless(is_string($body), RuntimeException::class, 'The SMS template could not be rendered.');

        return $body;
    }
}
