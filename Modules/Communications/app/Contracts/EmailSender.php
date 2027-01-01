<?php

declare(strict_types=1);

namespace Modules\Communications\Contracts;

use Illuminate\Mail\Mailable;

interface EmailSender
{
    /**
     * @param  string|list<string>  $recipients
     */
    public function sendEmail(string|array $recipients, Mailable $mailable, ?string $gatewayName = null): void;

    /**
     * @param  string|list<string>  $recipients
     * @param  array<string, string|int|float|bool>  $variables
     */
    public function sendTemplate(string|array $recipients, string $templateKey, array $variables = [], ?string $gatewayName = null): void;
}
