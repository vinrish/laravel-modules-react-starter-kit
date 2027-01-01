<?php

declare(strict_types=1);

namespace Modules\Communications\Contracts;

use Modules\Communications\DataTransferObjects\WhatsApp\WhatsAppSendResult;

interface WhatsAppSender
{
    /**
     * @param  string|list<string>  $recipients  E.164 phone numbers, optionally prefixed with +.
     */
    public function sendText(string|array $recipients, string $message, ?string $gatewayName = null): WhatsAppSendResult;
}
