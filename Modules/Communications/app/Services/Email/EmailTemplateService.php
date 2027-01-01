<?php

declare(strict_types=1);

namespace Modules\Communications\Services\Email;

use InvalidArgumentException;
use Modules\Communications\Exceptions\EmailTemplateNotFoundException;
use Modules\Communications\Exceptions\EmailTemplateVariablesMissingException;
use Modules\Communications\Models\EmailTemplate;
use RuntimeException;

final class EmailTemplateService
{
    /**
     * @param  array<string, string|int|float|bool>  $variables
     * @return array{subject: string, body: string}
     */
    public function render(string $templateKey, array $variables): array
    {
        $template = EmailTemplate::query()->where('key', $templateKey)->first();

        throw_if($template === null, EmailTemplateNotFoundException::class, $templateKey);

        $missingVariables = array_values(array_diff($template->variables(), array_keys($variables)));

        throw_if($missingVariables !== [], EmailTemplateVariablesMissingException::class, $templateKey, $missingVariables);

        return [
            'subject' => $this->replaceVariables($template->subject, $variables, false),
            'body' => $this->replaceVariables($template->body, $variables, true),
        ];
    }

    /**
     * @param  array<string, string|int|float|bool>  $variables
     */
    private function replaceVariables(string $content, array $variables, bool $escapeHtml): string
    {
        $rendered = preg_replace_callback(
            '/\{\{\s*([A-Za-z][A-Za-z0-9_]*)\s*\}\}/',
            static function (array $matches) use ($variables, $escapeHtml): string {
                $value = $variables[$matches[1]];

                throw_unless(is_scalar($value), InvalidArgumentException::class, 'Email template variables must be scalar values.');

                $stringValue = match (true) {
                    is_string($value), is_int($value), is_float($value) => (string) $value,
                    is_bool($value) => $value ? 'true' : 'false',
                    default => throw new InvalidArgumentException('Email template variables must be scalar values.'),
                };

                return $escapeHtml
                    ? e($stringValue)
                    : str_replace(["\r", "\n"], ' ', $stringValue);
            },
            $content,
        );

        throw_unless(is_string($rendered), RuntimeException::class, 'The email template could not be rendered.');

        return $rendered;
    }
}
